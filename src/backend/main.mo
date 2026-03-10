import Map "mo:core/Map";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  // Types
  type PostId = Nat;
  type Tag = Text;

  module Tag {
    public func compare(t1 : Tag, t2 : Tag) : Order.Order {
      Text.compare(t1, t2);
    };
  };

  public type BlogPost = {
    id : PostId;
    title : Text;
    author : Text;
    description : Text;
    videoUrl : Text;
    tags : [Tag];
    likes : Nat;
    views : Nat;
    createdAt : Int;
    updatedAt : Int;
    createdBy : Principal;
    likedBy : [Principal];
    bannerImage : ?Storage.ExternalBlob;
    categories : [Text];
  };

  public type UserProfile = {
    name : Text;
  };

  // Internal storage
  var postIdCounter = 0;
  let posts = Map.empty<PostId, BlogPost>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper to filter out deleted posts
  func getFilteredPosts() : [BlogPost] {
    posts.values().toArray();
  };

  func updateViewCount(id : PostId) {
    switch (posts.get(id)) {
      case (?post) {
        let updatedPost = { post with views = post.views + 1 };
        posts.add(id, updatedPost);
      };
      case (null) {}; // Should not occur due to prior existence check
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Public methods
  public shared ({ caller }) func createPost(
    title : Text,
    author : Text,
    description : Text,
    videoUrl : Text,
    tags : [Tag],
    bannerImage : ?Storage.ExternalBlob,
    categories : [Text],
  ) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create blog posts");
    };

    let postId = postIdCounter;
    postIdCounter += 1;

    let newPost : BlogPost = {
      id = postId;
      title;
      author;
      description;
      videoUrl;
      tags;
      likes = 0;
      views = 0;
      createdAt = Time.now();
      updatedAt = Time.now();
      createdBy = caller;
      likedBy = [];
      bannerImage;
      categories;
    };

    posts.add(postId, newPost);
    postId;
  };

  public shared ({ caller }) func getPosts(offset : Nat, limit : Nat) : async [BlogPost] {
    let allPosts = getFilteredPosts();
    let sortedPosts = allPosts.sort(
      func(a, b) {
        Int.compare(b.createdAt, a.createdAt);
      }
    );
    let paginatedPosts = sortedPosts.toVarArray<BlogPost>().sliceToArray(offset, offset + limit);

    // Increment view count for each fetched post
    for (post in paginatedPosts.vals()) {
      updateViewCount(post.id);
    };
    paginatedPosts;
  };

  public shared ({ caller }) func getPost(id : PostId) : async BlogPost {
    switch (posts.get(id)) {
      case (?post) {
        updateViewCount(id);
        post;
      };
      case (null) {
        Runtime.trap("Post does not exist: " # id.toText());
      };
    };
  };

  public shared ({ caller }) func likePost(id : PostId) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post does not exist: " # id.toText()) };
      case (?post) {
        if (post.likedBy.values().contains(caller)) {
          Runtime.trap("User already liked this post");
        };

        let updatedPost = {
          post with
          likes = post.likes + 1;
          likedBy = post.likedBy.concat([caller]);
        };

        posts.add(id, updatedPost);
        updatedPost.likes;
      };
    };
  };

  public shared ({ caller }) func unlikePost(id : PostId) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post does not exist: " # id.toText()) };
      case (?post) {
        if (not post.likedBy.values().contains(caller)) {
          Runtime.trap("User has not liked this post");
        };

        let filteredLikedBy = post.likedBy.filter(
          func(p) { p != caller }
        );

        let updatedPost = {
          post with
          likes = post.likes - 1 : Nat;
          likedBy = filteredLikedBy;
        };

        posts.add(id, updatedPost);
        updatedPost.likes;
      };
    };
  };

  public shared ({ caller }) func updatePost(
    id : PostId,
    title : Text,
    author : Text,
    description : Text,
    videoUrl : Text,
    tags : [Tag],
    bannerImage : ?Storage.ExternalBlob,
    categories : [Text],
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update blog posts");
    };

    switch (posts.get(id)) {
      case (null) {
        Runtime.trap("Post does not exist: " # id.toText());
      };
      case (?post) {
        let updatedPost = {
          post with
          title;
          author;
          description;
          videoUrl;
          tags;
          updatedAt = Time.now();
          bannerImage;
          categories;
        };

        posts.add(id, updatedPost);
      };
    };
  };

  public shared ({ caller }) func deletePost(id : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete blog posts");
    };

    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post does not exist: " # id.toText()) };
      case (?_) {
        posts.remove(id);
      };
    };
  };

  public query ({ caller }) func isAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func hasLiked(postId : Nat) : async Bool {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post does not exist: " # postId.toText()) };
      case (?post) { post.likedBy.values().contains(caller) };
    };
  };

  public shared ({ caller }) func filterPostsByCategory(category : Text, offset : Nat, limit : Nat) : async [BlogPost] {
    let postsByCategory = getFilteredPosts().filter(
      func(post) {
        post.categories.values().contains(category);
      }
    );
    let sortedPosts = postsByCategory.sort(
      func(a, b) {
        Int.compare(b.createdAt, a.createdAt);
      }
    );
    sortedPosts.toVarArray<BlogPost>().sliceToArray(offset, offset + limit);
  };
};
