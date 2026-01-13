import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "./create_Client";
import ProfilePic from "./assets/profile.png";
import EditImg from "./assets/edit.png";
import DeleteImg from "./assets/delete.png";
import "./MyBlogsDesign.css";

interface Post {
  id: string;
  content: string;
  image_url?: string | null;
  user_id: string;
  created_at: string;
}

export default function MyBlogs() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [userId, setUserId] = useState("");
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [profileImage, setProfileImage] = useState(ProfilePic);

  const postsPerPage = 5;

  useEffect(() => {
    const loggedIn = localStorage.getItem("loggedIn");
    const id = localStorage.getItem("userId");

    if (!loggedIn || !id) {
      navigate("/");
      return;
    }

    setUserId(id);
    setFirstName(localStorage.getItem("firstName") || "");
    setLastName(localStorage.getItem("lastName") || "");

    fetchPosts(id);
    fetchProfileImage(id);
  }, [navigate]);

  const fetchProfileImage = async (id: string) => {
    const { data } = await supabase
      .from("accounts")
      .select("profile_image_url")
      .eq("id", id)
      .single();

    if (data?.profile_image_url) {
      setProfileImage(data.profile_image_url);
    }
  };

  const fetchPosts = async (id: string) => {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    setPosts(data || []);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleEdit = (post: Post) => {
    setEditingPostId(post.id);
    setEditText(post.content);
    setEditImagePreview(post.image_url || null);
  };

  const saveEdit = async (postId: string) => {
    let imageUrl = editImagePreview;

    if (editImageFile) {
      try {
        const filePath = `${userId}/${Date.now()}-${editImageFile.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("post-image")
          .upload(filePath, editImageFile, { upsert: true });

        if (uploadError) {
          alert(`Image upload failed: ${uploadError.message}`);
          return;
        }

        const { data } = supabase.storage.from("post-image").getPublicUrl(filePath);
        imageUrl = data?.publicUrl || null;
      } catch (err) {
        console.error(err);
        alert("Unexpected error during image upload");
        return;
      }
    }

    const { error } = await supabase
      .from("posts")
      .update({ content: editText, image_url: imageUrl })
      .eq("id", postId);

    if (!error) {
      setEditingPostId(null);
      setEditImageFile(null);
      setEditImagePreview(null);
      fetchPosts(userId);

      if (selectedPost && selectedPost.id === postId) {
        setSelectedPost({ ...selectedPost, content: editText, image_url: imageUrl });
      }
    }
  };

  const cancelEdit = () => {
    setEditingPostId(null);
    setEditImageFile(null);
    setEditImagePreview(null);
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    await supabase.from("posts").delete().eq("id", postId);

    setSelectedPost(null);
    fetchPosts(userId);
  };

  const indexOfLast = currentPage * postsPerPage;
  const indexOfFirst = indexOfLast - postsPerPage;
  const currentPosts = posts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(posts.length / postsPerPage);

  const postsToShow = selectedPost ? [selectedPost] : currentPosts;

  return (
    <div className="dashboard-layout myblogs-page">
      
      <aside className="sidebar">
        <h1 className="sidebar-logo">BLOG WORLD</h1>
        <nav className="sidebar-nav">
          <button onClick={() => navigate("/dashboard")}>Home</button>
          <button className="active">MyBlogs</button>
          <button onClick={() => navigate("/view")}>Profile</button>
          <button className="logout" onClick={handleLogout}>Logout</button>
        </nav>
      </aside>

      
      <main className="dashboard-content">
        <div className="post-box">
          {selectedPost && (
            <button
              className="back-button inside"
              onClick={() => {
                setSelectedPost(null);
                cancelEdit();
              }}
            >
              ← Back to My Posts
            </button>
          )}

          {postsToShow.length > 0 ? (
            postsToShow.map((post) => (
              <div key={post.id} className="post-item-wrapper">
                <div
                  className={`post-item ${selectedPost ? "zoomed-post" : ""}`}
                  onClick={() => {
                    if (!selectedPost) setSelectedPost(post);
                  }}
                >
                  
                  <img
                    src={profileImage}
                    className="post-item-img"
                    alt="Profile"
                  />

                  <div className="post-item-content">
                    
                    {editingPostId === post.id ? (
                      <>
                        <textarea
                          className="edit-textarea"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                        />

                        
                        {editImagePreview && (
                          <div className="post-image-wrapper">
                            <img
                              src={editImagePreview}
                              alt="Preview"
                              className="post-image"
                            />
                            <button
                              className="remove-image-button"
                              onClick={() => setEditImagePreview(null)}
                            >
                              ×
                            </button>
                          </div>
                        )}

                        
                        <input
                          type="file"
                          accept="image/*"
                          id={`editImageUpload-${post.id}`}
                          style={{ display: "none" }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setEditImageFile(file);
                              setEditImagePreview(URL.createObjectURL(file));
                            }
                          }}
                        />

                        
                        <div className="edit-buttons">
                          <button onClick={() => saveEdit(post.id)}>Save</button>
                          <button onClick={cancelEdit}>Cancel</button>
                          <button
                            onMouseDown={(e) => {
                              e.preventDefault();
                              document
                                .getElementById(`editImageUpload-${post.id}`)
                                ?.click();
                            }}
                          >
                            Upload Image
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        
                        <p>{post.content}</p>
                        {post.image_url && (
                          <img
                            src={post.image_url}
                            alt="Post"
                            className="post-image"
                          />
                        )}
                        <small>
                          Posted at {new Date(post.created_at).toLocaleString()}
                        </small>
                      </>
                    )}
                  </div>

                  
                  {selectedPost?.id === post.id &&
                    editingPostId !== post.id && (
                      <>
                        <img
                          src={EditImg}
                          className="edit-img-topright"
                          alt="Edit"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(post);
                          }}
                        />
                        <img
                          src={DeleteImg}
                          className="delete-img-topright"
                          alt="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(post.id);
                          }}
                        />
                      </>
                    )}
                </div>
              </div>
            ))
          ) : (
            <p style={{ color: "#cfcfcf", textAlign: "center" }}>No posts yet.</p>
          )}
        </div>

        
        {!selectedPost && totalPages > 1 && (
          <div className="pagination">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={currentPage === i + 1 ? "active-page" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}

        
        <div className="card">
          <img src={profileImage} alt="Profile" />
          <h2>
            Hello, {firstName} {lastName}!
          </h2>
        </div>
      </main>
    </div>
  );
}