
import axios from "axios"; //HTTP
import React, { useState } from "react"; //hook
import "./add_data.css";

function AddData({ onClose }) { //functional component
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    description: "",
    comments: "",
  });

  const token = localStorage.getItem("access_token");//retreive the jwt token

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
// handling submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {// payload sent
      name: formData.name,
      age: parseInt(formData.age),//str to integer
      gender: formData.gender,
      task_description: formData.description,
      comments: formData.comments,
    };
//POST
    try {
      await axios.post("http://localhost:8000/api/add-task/", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert("Data added successfully!");
      setFormData({
        name: "",
        age: "",
        gender: "Male",
        description: "",
        comments: "",
      });
      onClose();
    } catch (error) {
      console.error("Error submitting data:", error);
      alert("Failed to add data.");
    }
  };

  return (
    <div className="overlay">
      <div className="card-container">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h2 className="form-title">Add Data</h2>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Name:
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Age:
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Gender:
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label>
            Task Description:
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Comments:
            <textarea
              name="comments"
              value={formData.comments}
              onChange={handleChange}
            />
          </label>
          <button type="submit" className="submit-btn">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddData;
;

