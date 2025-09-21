import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000";

const ImageUploader: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<string[]>([]);

  // Load all previously uploaded images
  const fetchImages = async () => {
    try {
      const res = await axios.get<string[]>(`${API_URL}/uploads`);
      setImages(res.data);
    } catch (err) {
      console.error("Failed to fetch images", err);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      await axios.post<{ fileUrl: string }>(`${API_URL}/uploads`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFile(null);
      await fetchImages(); // refresh images after upload
    } catch (err) {
      console.error(err);
      alert("Upload failed!");
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert("Image path copied to clipboard!");
  };

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h2>Image Uploader (React + TS)</h2>

      <input type="file" accept="image/*" onChange={handleFileChange} />
      <br />
      <br />

      <button onClick={handleUpload}>Upload</button>

      <div style={{ marginTop: "30px"}}>
        <h3>Uploaded Images:</h3>
        {images.length === 0 && <p>No images uploaded yet.</p>}

        {images.map((url) => (
          <div
            key={url}
            style={{
              marginBottom: "20px",
              border: "1px solid #ccc",
              padding: "10px",
              borderRadius: "8px",
                display: "inline-block",
                marginRight: "10px",
                width: "150px",
            }}
          >
            <img
              src={url}
              alt="Uploaded"
              style={{
                width: "100px",
                borderRadius: "8px",
                display: "block",
                margin: "0 auto 10px",
              }}
            />
            <input
              type="text"
              value={url}
              readOnly
              style={{ width: "80%", padding: "5px" }}
            />
            <button
              onClick={() => copyToClipboard(url)}
              style={{ marginLeft: "10px" }}
            >
              Copy Path
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageUploader;
