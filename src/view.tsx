import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "./create_Client";
import ProfilePic from "./assets/profile.png"; // default avatar
import "./viewDesign.css";

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  profile_image_url?: string | null;
}

export default function View() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      navigate("/");
      return;
    }
    fetchUser(userId);
  }, [navigate]);

  const fetchUser = async (id: string) => {
    const { data, error } = await supabase
      .from("accounts")
      .select("*")
      .eq("id", id)
      .single();

    if (!error && data) setUser(data);
  };

  const handleEdit = (field: string) => {
    if (!user) return;
    setEditingField(field);
    setEditValue((user as any)[field]);
  };

  const saveEdit = async () => {
    if (!user || !editingField) return;

    const { error } = await supabase
      .from("accounts")
      .update({ [editingField]: editValue })
      .eq("id", user.id);

    if (!error) {
      setUser({ ...user, [editingField]: editValue });
      setEditingField(null);
    }
  };

  
  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;

    
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    
    if (user.profile_image_url) {
      const oldPath = user.profile_image_url.split('/').slice(-2).join('/');
      await supabase.storage.from("avatars").remove([oldPath]);
    }

    
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      console.error("Upload failed:", uploadError.message);
      alert("Upload failed: " + uploadError.message);
      return;
    }

    
    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

    if (data?.publicUrl) {
      
      const { error: updateError } = await supabase
        .from("accounts")
        .update({ profile_image_url: data.publicUrl })
        .eq("id", user.id);

      if (updateError) {
        console.error("Database update failed:", updateError);
        return;
      }

      
      setUser({ ...user, profile_image_url: data.publicUrl });
      alert("Profile picture updated successfully!");
    }
  };

  if (!user) return <div className="dashboard-content">Loading...</div>;

  return (
    <div className="dashboard-layout view-page">
      
      <aside className="sidebar">
        <h1 className="sidebar-logo">BLOG WORLD</h1>
        <nav className="sidebar-nav">
          <button onClick={() => navigate("/dashboard")}>Home</button>
          <button onClick={() => navigate("/myblogs")}>MyBlogs</button>
          <button className="active">Profile</button>
          <button
            className="logout"
            onClick={() => {
              localStorage.clear();
              navigate("/");
            }}
          >
            Logout
          </button>
        </nav>
      </aside>

      
      <main className="dashboard-content">
        <div className="post-box view-box">
          <h2 style={{ color: "#fff", textAlign: "center", marginBottom: "20px" }}>My Account Info</h2>

          {["first_name", "last_name", "email", "password"].map((field) => (
            <div className="post-content" key={field}>
              <strong>{field.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}:</strong>{" "}
              {editingField === field ? (
                <>
                  <input
                    type={field === "password" ? "password" : "text"}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="edit-input"
                  />
                  <div className="buttons">
                    <button className="save-btn" onClick={saveEdit}>Save</button>
                    <button className="cancel-btn" onClick={() => setEditingField(null)}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <span>{field === "password" ? "*".repeat(user.password.length) : (user as any)[field]}</span>
                  <button className="edit-btn" onClick={() => handleEdit(field)}>Change</button>
                </>
              )}
            </div>
          ))}

          
          <div className="profile-bottom">
            <label htmlFor="profile-upload">
              <img
                src={user.profile_image_url || ProfilePic}
                alt="Profile"
                className="small-profile-icon"
              />
            </label>
            <input
              type="file"
              id="profile-upload"
              style={{ display: "none" }}
              accept="image/*"
              onChange={handleProfileUpload}
            />
          </div>
        </div>

        
        <div className="card">
          <img
            src={user.profile_image_url || ProfilePic}
            alt="Profile"
            style={{ width: "120px", height: "120px", borderRadius: "50%", objectFit: "cover" }}
          />
          <h2 style={{ marginTop: "15px", color: "#fff" }}>
            {user.first_name} {user.last_name}
          </h2>
        </div>
      </main>
    </div>
  );
}
