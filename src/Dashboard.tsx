import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "./create_Client";
import ProfilePic from "./assets/profile.png";
import "./DashboardDesign.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [postText, setPostText] = useState("");
  const [showUpload, setShowUpload] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userId, setUserId] = useState("");
  const [profileImage, setProfileImage] = useState(ProfilePic);

  
  useEffect(() => {
    const loggedIn = localStorage.getItem("loggedIn");
    const id = localStorage.getItem("userId");

    if (!loggedIn || !id) {
      navigate("/");
      return;
    }

    setUserId(id);
    fetchUserData(id);
  }, [navigate]);

  const fetchUserData = async (id: string) => {
    const { data } = await supabase
      .from("accounts")
      .select("first_name, last_name, profile_image_url")
      .eq("id", id)
      .single();

    if (data) {
      setFirstName(data.first_name);
      setLastName(data.last_name);
      if (data.profile_image_url) setProfileImage(data.profile_image_url);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  
  const handlePost = async () => {
    if (!postText.trim() && !imageFile) {
      alert("Post cannot be empty");
      return;
    }

    let imageUrl: string | null = null;

    if (imageFile) {
      try {
        const filePath = `${userId}/${Date.now()}-${imageFile.name}`;

        console.log("Attempting to upload to:", filePath);
        console.log("File size:", imageFile.size);
        console.log("File type:", imageFile.type);

        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("post-image")
          .upload(filePath, imageFile, { upsert: true });

        if (uploadError) {
          console.error("Upload error details:", uploadError);
          alert(`Image upload failed: ${uploadError.message}`);
          return;
        }

        console.log("Upload successful:", uploadData);

        
        const { data } = supabase.storage
          .from("post-image")
          .getPublicUrl(filePath);

        console.log("Public URL data:", data);

        if (!data?.publicUrl) {
          alert("Failed to get image URL");
          return;
        }

        imageUrl = data.publicUrl;
        console.log("Final image URL:", imageUrl);
      } catch (err) {
        console.error("Unexpected error during image upload:", err);
        alert("An unexpected error occurred during upload");
        return;
      }
    }

    
    const { error } = await supabase.from("posts").insert({
      user_id: userId,
      content: postText,
      image_url: imageUrl,
    });

    if (error) {
      console.error("Post insertion error:", error);
      alert("Post failed");
      return;
    }

    setPostText("");
    setImageFile(null);
    setImagePreview(null);
    setShowUpload(false);

    alert("Post added!");
  };

  return (
    <div className="dashboard-layout">
      
      <aside className="sidebar">
        <h1 className="sidebar-logo">BLOG WORLD</h1>
        <nav className="sidebar-nav">
          <button className="active">Home</button>
          <button onClick={() => navigate("/myblogs")}>MyBlogs</button>
          <button onClick={() => navigate("/view")}>Profile</button>
          <button className="logout" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </aside>

      
      <main className="dashboard-content">
        <div className="post-square">
          <img src={profileImage} alt="Profile" className="post-profile" />

          <div className="post-input-container">
            <textarea
              className="post-input"
              placeholder="What's on your mind?"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              onFocus={() => setShowUpload(true)}
              onBlur={() => {
                if (!postText.trim() && !imagePreview) setShowUpload(false);
              }}
            />

            
           {imagePreview && (
            <div className="post-image-wrapper">
             <img
               src={imagePreview}
                alt="Preview"
               className="post-image-preview"
               />
             <button
               className="remove-image-button"
               onClick={() => {
               setImageFile(null);
               setImagePreview(null);
               }}
               >
                ×
              </button>
               </div>
              )}

            
            <input
              type="file"
              accept="image/*"
              id="imageUpload"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setImageFile(file);
                  setImagePreview(URL.createObjectURL(file));
                }
              }}
            />

            
            {showUpload && (
              <button
                className="upload-button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  document.getElementById("imageUpload")?.click();
                }}
              >
                Upload Image
              </button>
            )}

            <button className="post-button" onClick={handlePost}>
              Post
            </button>
          </div>
        </div>

        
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