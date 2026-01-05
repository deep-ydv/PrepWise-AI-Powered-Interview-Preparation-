import { ChevronDown, ChevronUp, Code2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AutoCodeBlock from './AutoCodeBlock';
import ReactMarkdown from "react-markdown";
import { updateQuestionAnswers } from '../../../../backend/src/controllers/learningCardController';
import { MdDeleteForever } from "react-icons/md";
import FullPageLoader from '../AllLoaders/FullPageLoader';


const FinalOutput = () => {
  const {id}=useParams();
  const [loading,setLoading]=useState(true);
  const [learningCard,setLearningCard]=useState();
const [updateDate,setUpdateDate]=useState("30 Oct 2025")
const [openIndex, setOpenIndex] = useState(null);
const [showCodeIndex, setShowCodeIndex] = useState(false);
const [currIndex,setCurrIndex]=useState(0);
const [isOpen,setIsOpen]=useState(false);
const [isUpdated,setIsUpdated]=useState(false);
const [contentLoading,setContentLoading]=useState(false);
const navigate=useNavigate();

const handleDeletePopUp=()=>{
  setIsOpen((prev)=>!prev);
}

const handleShowCode=(e,idx)=>{
  e.preventDefault();
  setShowCodeIndex(prev=>!prev);
  setCurrIndex(idx);
}
function getCurrentFormattedDate() {
  const now = new Date();
  const day = now.getDate();
  const month = now.toLocaleString("default", { month: "short" });
  const year = now.getFullYear();
  const fullDate= `${day} ${month} ${year}`;
  setUpdateDate(fullDate);
}



const updateQA=async()=>{
  setLoading(true);
  const prompt = `
  You are an expert Professional Interviewer and Subject-Matter Specialist.
  Generate exactly 8 interview questions and answers based on the following details.
  
  Role: ${learningCard.role}
  Experience Level: ${learningCard.experience} in years
  Key Topics: ${learningCard.topics}
  Description: ${learningCard.description}
  
  -------------------------------
  CRITICAL OUTPUT REQUIREMENT
  -------------------------------
  Return ONLY valid, strict JSON.
  The response MUST be directly parsable using JSON.parse().
  Do NOT include markdown outside JSON strings.
  Do NOT include explanations, comments, or extra text.
  Do NOT include trailing commas.
  Do NOT include unescaped newlines inside string values.
  Use \\n explicitly for line breaks inside strings.
  
  -------------------------------
  JSON STRUCTURE RULES
  -------------------------------
  - The root must be a JSON array.
  - The array must contain EXACTLY 8 objects.
  - Each object must contain EXACTLY these three fields:
    1. "question"
    2. "theoreticalAnswer"
    3. "codingExample"
  
  No additional fields are allowed.
  
  -------------------------------
  STRICT CONTENT RULES
  -------------------------------
  
  1. "theoreticalAnswer" (THEORY ONLY):
  - Must contain ONLY theoretical explanation.
  - Do NOT include code, pseudo-code, inline snippets, variable names, or programming syntax.
  - Do NOT use backticks.
  - Use Markdown formatting ONLY inside the string value.
  - All line breaks MUST be written as \\n.
  - Allowed formatting:
    - Headings (##, ###)
    - Bullet points (-)
    - Numbered lists (1., 2., 3.)
  - Write in a professional interviewer-style tone.
  - Clear, concise, and interview-focused.
  
  2. "codingExample" (CODE ONLY IF REQUIRED):
  - Include a coding example ONLY if the concept genuinely requires code.
  - For non-technical or conceptual questions, return an empty string "".
  - If included:
    - Return ONLY code.
    - Wrap code strictly inside Markdown fenced blocks.
    - Specify language (e.g., \`\`\`js, \`\`\`java).
    - Do NOT include explanations.
    - Keep it short and focused.
  - Ensure code content is valid and relevant.
  
  -------------------------------
  QUALITY & CONSISTENCY
  -------------------------------
  - Questions must be realistic and interview-relevant.
  - Difficulty must match the given role and experience.
  - Maintain consistent structure and clarity.
  - Avoid filler content or unnecessary verbosity.
  
  -------------------------------
  OUTPUT FORMAT EXAMPLE (FORMAT ONLY)
  -------------------------------
  
  [
    {
      "question": "What is dependency injection and why is it used?",
      "theoreticalAnswer": "## Definition\\n- Dependency Injection is a design principle where dependencies are provided from outside rather than created internally.\\n\\n## Why it is used\\n- Improves modularity and separation of concerns.\\n- Makes systems easier to test and maintain.\\n- Reduces tight coupling between components.",
      "codingExample": "\`\`\`js\\nclass Service {\\n  getData() {\\n    return 'data';\\n  }\\n}\\n\\nclass Controller {\\n  constructor(service) {\\n    this.service = service;\\n  }\\n}\\n\`\`\`"
    },
    {
      "question": "How do you prioritize tasks in a high-pressure environment?",
      "theoreticalAnswer": "## Approach\\n- Assess urgency, impact, and deadlines.\\n- Break complex tasks into smaller steps.\\n- Reevaluate priorities as requirements evolve.\\n\\n## Result\\n- Ensures timely delivery while maintaining quality.",
      "codingExample": ""
    }
  ]
  
  Generate ONLY the JSON array. Do not add anything else.
  `;
  


  try{
      const res=await fetch(`http://localhost:8000/api/learningcards/update-qa/${id}`,{
        method:"PATCH",
        headers:{ 
          "Content-Type":"application/json",
        },
        body: JSON.stringify({
          "content":prompt
        }),
      });

      const finalData=await res.json();
      console.log(finalData);

  }
  catch(error){
    console.log("Error in updating QA");
  }
  finally{
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }
  setIsUpdated((prev)=>!prev);
  
}

const handleLoadMore=()=>{
  setContentLoading(true);
  console.log("Click is done");
  updateQA();
  getCurrentFormattedDate();
}

  const getLearningCard=async()=>{
    try{
      const res=await fetch(`http://localhost:8000/api/learningcards/${id}`);
      const data=await res.json();
      console.log(data);
      setLearningCard(data.learningCard);
      setLoading(false);
    }
    catch(error){
      console.log("error in fetching learningCardByID",error);
    }
  }
  const confirmDelete=async()=>{
    try{
      const response=await fetch(`http://localhost:8000/api/learningcards/delete/${id}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const deletedCard=await response.json();
      console.log(deletedCard);
      if(deletedCard)
      navigate("/dashboard");
    }
    catch(error){
      console.log("Error in deletion of learning card");
    }
  }

  useEffect(() => {
   getLearningCard();
  getCurrentFormattedDate();

  }, [isUpdated]);

  return loading?<FullPageLoader isLoading={loading}/> : (
    <div className="relative min-h-screen bg-gray-50 py-10 px-6 flex flex-col lg:flex-row items-start gap-6">
      {isOpen && (
  <>
    {/* 🔹 Background Blur Overlay */}
    <div
      className="
        fixed inset-0
        bg-black/30
        backdrop-blur-sm
        z-40
      "
      onClick={() => setIsOpen(false)}
    />
    {/* Delete Card Pop Up Section*/}
    <div className="z-50 shadow-xl absolute flex flex-col gap-4  top-60 left-140  p-6 rounded-2xl bg-red-400 text-white">
        <p className='font-bold'>Are you sure you want to delete this card?</p>
        <div className="flex  justify-end gap-4">
          <button className="px-4 border border-red-500 rounded-lg py-1 bg-white text-black cursor-pointer hover:text-white hover:bg-red-500 hover:border-0 text-sm" onClick={handleDeletePopUp}>Cancel</button>
          <button className="px-4 border border-red-500 rounded-lg py-1 bg-white text-black cursor-pointer hover:text-white hover:bg-red-500  text-sm" onClick={confirmDelete} >Delete</button>

        </div>
    </div>
    </>
)}
    
    {/* Main Q&A Section */}
    <div className="w-full lg:w-2/3">
      <h1 className="flex justify-between text-2xl font-semibold text-gray-900 ">
          
        <p>
        {learningCard.role}
        </p>
        <button onClick={handleDeletePopUp} className="text-black text-3xl cursor-pointer hover:text-red-500">
        <MdDeleteForever />
        </button>
        
        </h1>
      <p className="text-gray-500 mb-4">{learningCard.topics}</p>

      <div className="flex flex-wrap gap-3 mb-10">
        <span className="bg-black text-white px-4 py-1.5 rounded-full text-sm">Experience: {learningCard.experience} Years</span>
        <span className="bg-black text-white px-4 py-1.5 rounded-full text-sm">{learningCard.questionAnswers.length} Q&amp;A</span>
        <span className="bg-black text-white px-4 py-1.5 rounded-full text-sm">Last Updated: {updateDate?updateDate:"30 Oct 2025"}</span>
      </div>

      <h2 className="text-lg font-semibold mb-4">Interview Q &amp; A</h2>

      <div className="space-y-4">
        {learningCard.questionAnswers.map((item, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex justify-between items-center text-left px-5 py-4 font-medium text-gray-900 hover:bg-gray-50"
            >
              <span>Q. {item.question}</span>
              {openIndex === index ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>

            {openIndex === index && (
              <div className="px-6 py-4 border-t border-gray-100 bg-white text-gray-700 text-sm leading-relaxed">
                {typeof item.theoreticalAnswer === "string" ? <p><ReactMarkdown>{item.theoreticalAnswer}</ReactMarkdown></p> : item.theoreticalAnswer}
                { item.codingExample.length>0 &&
                <button
                  onClick={(e)=>handleShowCode(e,index)}
                  className="mt-4 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  <Code2 className="w-4 h-4" />
                  {showCodeIndex?"Hide Coding Example":"Coding Example"} 
                </button>

                }
              </div>
            )}
          </div>
        ))}
      </div>
      <div onClick={handleLoadMore} className="px-4 py-2 bg-black text-white shadow hover:shadow-2xl cursor-pointer text-center">Load More</div>
    </div>

    {/* Side Panel */}
    {showCodeIndex && (
  <div
    className="
      fixed 
      top-0 right-0 
      h-screen 
      w-full 
      lg:w-[50%] 
      bg-white 
      border-l 
      border-gray-200 
      shadow-xl 
      overflow-y-auto 
      z-50 
      px-6
      border-y-amber-400
      
    "
  >
    {/* Header (fixed inside panel) */}
    <div className="sticky top-0 bg-white  z-10 py-4 flex justify-between items-center">
      <button
        onClick={() => setShowCodeIndex(false)}
        className="text-gray-500 hover:text-gray-700"
      >
        <X className="w-5 h-5" />
      </button>
    </div>

    {/* Scrollable content */}
    <div className="text-gray-700 text-sm leading-relaxed">
      <AutoCodeBlock
        code={learningCard.questionAnswers[currIndex].codingExample}
      />
    </div>
  </div>
)}

  
  </div>
  )
}

export default FinalOutput