import { User } from "lucide-react";
import React, { useContext, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {InterviewContext} from '../../context/InterviewContext'
import { UserContext } from "../../context/userContext";
import FullPageLoader from "../AllLoaders/FullPageLoader";
import Pseudo from "./Pseudo";
import ResponseLoader from "./ResponseLoader";
const InterviewJourneyModal = ({ onClose }) => {
  const  {setFormData,responseLoading,setResponseLoading,setIsAdd}= useContext(InterviewContext);
const navigate=useNavigate();
  const [form, setForm] = useState({
    role: "",
    experience: "",
    topics: "",
    description: "",
  });
  const [loading,setLoading]=useState(false);

  const {user}=useContext(UserContext);
  const {setLearningCardID}=useContext(InterviewContext);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  

  const handleSubmit = async(e) => {
    setLoading(true);
    e.preventDefault();
    let learningCardID="not-valid";
    const prompt = `
    You are an expert Professional Interviewer and Subject-Matter Specialist.
    Generate exactly 8 interview questions and answers based on the following details:
    
    Role: ${form.role}
    Experience Level: ${form.experience} in years
    Key Topics: ${form.topics}
    Description: ${form.description}
    
    Guidelines:
    - Return output only in pure JSON (no extra text before or after the JSON).
    - JSON structure: an array of objects.
    - Each object must have exactly three fields:
      1. 'question'
      2. 'theoreticalAnswer'
      3. 'codingExample'
    
    ----------------------------------
    STRICT CONTENT RULES (IMPORTANT)
    ----------------------------------
    
    1. 'theoreticalAnswer' rules (NO CODE ALLOWED):
    - This field must contain THEORY ONLY.
    - DO NOT include any code, pseudo-code, inline snippets, variable names, or programming syntax.
    - DO NOT use backticks (\`\`\`) or language keywords (e.g., import, function, class).
    - Use clean Markdown formatting suitable for react-markdown:
      - Headings (e.g., ##, ###)
      - Bullet points
      - Numbered lists
      - Short explanatory paragraphs
    - Explain the concept deeply enough for clear understanding, but avoid unnecessary length.
    - Write in a professional, interviewer-style tone focused on clarity and real-world understanding.
    
    2. 'codingExample' rules (CODE ONLY WHEN NECESSARY):
    - Include a coding example ONLY if the concept genuinely requires code to understand it.
    - This usually applies to software engineering, programming concepts, frameworks, algorithms, or technical system logic.
    - For non-technical or purely conceptual questions, return an empty string "".
    - When included:
      - Provide ONLY code (no explanations).
      - Wrap the code strictly inside Markdown fenced code blocks.
      - Specify the language (e.g., \`\`\`js, \`\`\`python, \`\`\`java).
      - Keep the example short, focused, and directly relevant to the question.
    
    ----------------------------------
    QUALITY & CONSISTENCY
    ----------------------------------
    - Ensure all questions are realistic and interview-relevant.
    - Align difficulty with the given role and experience level.
    - Avoid filler content and overly academic language.
    - Maintain consistent formatting and clarity across all questions.
    
    ----------------------------------
    EXAMPLE STRUCTURE (FORMAT ONLY)
    ----------------------------------
    
    [
      {
        "question": "What is dependency injection and why is it used?",
        "theoreticalAnswer": "## Definition\\n- Dependency Injection is a design principle where dependencies are provided from outside rather than created internally.\\n\\n## Why it is used\\n- Improves modularity and separation of concerns.\\n- Makes code easier to test and maintain.\\n- Reduces tight coupling between components.",
        "codingExample": "\`\`\`js
    class Service {
      getData() {
        return 'data';
      }
    }
    
    class Controller {
      constructor(service) {
        this.service = service;
      }
    }
    \`\`\`"
      },
      {
        "question": "How do you prioritize tasks in a high-pressure environment?",
        "theoreticalAnswer": "## Approach\\n- Evaluate urgency, impact, and deadlines.\\n- Break large tasks into manageable steps.\\n- Reassess priorities regularly as requirements change.\\n\\n## Outcome\\n- Ensures critical tasks are completed on time while maintaining overall productivity.",
        "codingExample": ""
      }
    ]
    
    Generate only the JSON array, nothing else.
    `;
    

    try{
      const response=await fetch("http://localhost:8000/api/learningcards",{
      method:"POST",
      headers:{ 
        "Content-Type":"application/json",
      },
      body: JSON.stringify({
        "description": form.description,
        "email": user.email,
        "experience": form.experience,
        "role": form.role,
        "topics": form.topics,
        "content":prompt,
      }),
    });
    const backendResponse=await response.json();
    if(backendResponse){
      // setLearningCardID(backendResponse.data._id);
      learningCardID=backendResponse.data._id;
    navigate(`/learningcard/${learningCardID}`);
    
    setLoading(false);

      console.log("Backend Response",backendResponse);
    }
  //  console.log(backendResponse.data._id);

    }
    catch(error){
      console.log("Error in fetching ...", error);
    }
    console.log(form);
    setFormData(form);
    // setLearningCardID()
    setIsAdd(false);
    // alert("Session created successfully!");
    console.log("gemini response initiated");
  };
  const handleCreateSession=()=>{
  }
  const handleClose=()=>{
    // navigate("/dashboard");
    setIsAdd(false);
  }
  
  return loading? <FullPageLoader isLoading={loading}/>  :  (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md sm:max-w-lg p-6 relative">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>

        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Start a New Interview Journey
        </h2>
        <p className="text-gray-600 text-sm mb-6">
          Fill out a few quick details and unlock your personalized set of
          interview questions!
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Target Role
            </label>
            <input
              type="text"
              name="role"
              placeholder="e.g., Frontend Developer, UI/UX Designer, etc."
              value={form.role}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Years of Experience
            </label>
            <input
              type="number"
              min="0"
              name="experience"
              placeholder="e.g., 1 year, 3 years, 5+ years"
              value={form.experience}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Topics to Focus On
            </label>
            <input
              type="text"
              name="topics"
              placeholder="Comma-separated, e.g., React, Node.js, MongoDB"
              value={form.topics}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Description
            </label>
            <textarea
              name="description"
              placeholder="Any specific goals or notes for this session"
              value={form.description}
              onChange={handleChange}
              rows="3"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black resize-none"
            ></textarea>
          </div>

          <button 
            type="submit"
            onClick={handleCreateSession}
            className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition"
          >
            Create Session
          </button>
        </form>
        
      </div>
    </div>
  );
};

export default InterviewJourneyModal;
