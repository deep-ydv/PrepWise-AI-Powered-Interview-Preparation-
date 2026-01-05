import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useContext } from "react";
import { UserContext } from "../../context/userContext";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { getAuth, signOut } from "firebase/auth";
import InterviewJourneyModal from "../../components/cards/InterviewJourneyModal";
import { InterviewContext } from "../../context/InterviewContext";
// import GeminiResponse from "../Other/GeminiResponse";

const userData = {
  name: "John Doe",
  avatar:
    "https://api.dicebear.com/7.x/adventurer/svg?seed=John",
};


const gradientColors = [
  "from-green-200 to-green-100",
  "from-blue-200 to-blue-100",
  "from-pink-200 to-pink-100",
  "from-purple-200 to-purple-100",
  "from-yellow-200 to-yellow-100",
  "from-indigo-200 to-indigo-100",
  "from-red-200 to-red-100",
  "from-teal-200 to-teal-100",
  "from-cyan-200 to-cyan-100",
  "from-orange-200 to-orange-100",
  "from-lime-200 to-lime-100",
  "from-emerald-200 to-emerald-100",
  "from-rose-200 to-rose-100",
  "from-sky-200 to-sky-100",
  "from-violet-200 to-violet-100",
  "from-amber-200 to-amber-100",
  "from-fuchsia-200 to-fuchsia-100",
  "from-stone-200 to-stone-100",
  "from-slate-200 to-slate-100",
  "from-zinc-200 to-zinc-100",
];

const Dashboard = () => {
  const [onClose,setOnClose]=useState(false);
  const {user,setUser}=useContext(UserContext);
  const {geminiData,responseLoading,isAdd,setIsAdd}=useContext(InterviewContext);
  const navigate=useNavigate();
  const auth=getAuth();
  const [profilePic,setProfilePic]=useState(null);
  const [allLearningCards,setAllLearningCards]=useState([]);

  useEffect(()=>{
    if(!user) navigate("/login");
  },[])

  const  getRandomGradient=()=>{
    const randomIndex = Math.floor(Math.random() * gradientColors.length);
    return gradientColors[randomIndex];
  }
  const  getInitials=(str)=> {
    const initials = str
      .trim()
      .split(/\s+/)
      .map(word => word[0]?.toUpperCase())
      .slice(0, 2)
      .join("");
  
    // If only one letter → add "D"
    if (initials.length === 1) return initials + "D";
    return initials;
  }
  const handleLogout = async () => {
    try {
      await signOut(auth);  // 🔥 Firebase logout
      console.log("User signed out");
      setUser(null);
      navigate("/"); // Redirect to login or home
    } catch (error) {
      console.error("Logout error:", error);
    }
  };
  const handleAddNew=()=>{
    setIsAdd((prev)=>!prev);
  }
  const fetchAllLearningCards=async()=>{
    try{
      console.log("i m user",user);
      const response=await fetch("http://localhost:8000/api/learningcards",{
        method:"GET",
        headers:{
          "Content-Type":"application/json",
          "email":`${user.email}`,
        },
    
      })
      const data=await response.json();
      console.log("all learning cards",data.learningCards);
      setAllLearningCards(data.learningCards);
    }
    catch(error){
      console.log("Error in fetchin learning cards",error);
    }
  }
  const handleCardClick=(item)=>{
    console.log(item);
    navigate(`/learningcard/${item._id}`);
  }
  function formatDate(isoString) {
    const date = new Date(isoString);
    const options = { day: "2-digit", month: "short", year: "numeric" };
    return date.toLocaleDateString("en-GB", options).replace(",", "");
  }
  useEffect(()=>{
    fetchAllLearningCards();
  },[user])
  return  user&&(
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Interview Prep AI</h1>

        <div className="flex items-center gap-3">
          <img
            src={user.reloadUserInfo.photoUrl?user.reloadUserInfo.photoUrl:"https://i.pinimg.com/564x/57/00/c0/5700c04197ee9a4372a35ef16eb78f4e.jpg"}
            alt="User"
            className="w-10 h-10 rounded-full border"
          />
          <div >
            <p className="font-semibold text-gray-800">{user.displayName}</p>
            {/* <p className="font-semibold text-gray-400 text-[10px]">{user.email}</p> */}
            <button onClick={handleLogout} className="text-sm text-orange-500 font-medium hover:underline">
              Logout
            </button>
            
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {allLearningCards.map((item, i) => (
          <div onClick={()=>handleCardClick(item)}
            key={i}
            className={`bg-linear-to-br ${getRandomGradient()} border border-gray-200 rounded-2xl shadow-sm hover:shadow-lg transition p-5`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-white text-gray-800 font-bold text-sm w-10 h-10 flex items-center justify-center rounded-md shadow">
                {getInitials(item.role)}
              </div>
              <div>
                <h2 className="font-semibold text-lg">{item.role}</h2>
                <p className="text-xs text-gray-500">{item.topics}</p>
              </div>
            </div>

            <div className="flex justify-between text-xs text-black mb-2">
              <span>Experience: {item.experience} Year</span>
              <span>{item.questionAnswers.length} Q&A</span>
            </div>
            <p className="text-xs text-gray-800 mb-2">
              Last Updated: {formatDate(item.createdAt)}
            </p>

            <p className="text-sm text-gray-700">{item.description}</p>
          </div>
        ))}
      </div>

      {/* Add New Button */}
      <button onClick={handleAddNew} className="fixed bottom-6 right-6 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-full flex items-center gap-2 shadow-lg transition">
        <Plus size={18} />
        Add New
      </button>
      {isAdd && <InterviewJourneyModal onClose={onClose}/>}
      {}
    </div>
  );
};

export default Dashboard;
