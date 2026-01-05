import { GoogleGenAI } from "@google/genai";
import LearningCard from "../models/LearningCardModel.js";
// import dotenv from "dotenv";

async function geminiResponse(content) {
  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: content,
    });

    // res.json({output:response.text});

    let rawText = response.text; // AI / backend response

    // 🧹 Remove markdown formatting
    let cleanText = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // 🧩 Parse JSON safely
    let parsedOutput;
    try {
      parsedOutput = JSON.parse(cleanText);
    } catch (err) {
     console.log("Error in parsed output gemini Response1",err.message);
    }
    return parsedOutput;
  } catch (error) {
    console.log("Error in gemini Response 2",error.message);
   
  }
}

export const createLearningCard = async (req, res) => {
  const { content } = req.body;
  try {
    const parsedOutput = await geminiResponse(content);
    // ✅ Send clean structured data
    // console.log(parsedOutput);

    const {
      role,
      experience,
      topics,
      description,
      email,
      // 👈 array of JSON objects
    } = req.body;
    // console.log(role);
    // console.log(questionAnswers);
    // Optional validation
    if (!role || !experience || !topics || !email) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    const newLearningCard = new LearningCard({
      role,
      experience,
      topics,
      description,
      email,
      questionAnswers: parsedOutput, // 👈 saved properly
    });

    await newLearningCard.save();

    res.status(201).json({
      message: "LearningCard created successfully",
      data: newLearningCard,
    });
  } catch (error) {
    console.error("Error creating LearningCard:", error);

    res.status(500).json({
      message: "Error creating LearningCard",
      error: error.message,
    });
  }
};

export const getAllLearningCards = async (req, res) => {
  try {
    const email = req.headers["email"];
    if (!email) {
      console.log("Email not found...");
      return res.status(400).json({ message: "Email is required" });
    }

    const learningCards = await LearningCard.find({ email });
    res.status(200).json({ learningCards: learningCards });
  } catch (error) {
    console.log("Error in getting all learning cards...");
    res.status(500).json({ message: "Error GettingAll Learning Card", error });
  }
};

export const getLearningCardById = async (req, res) => {
  try {
    const { id } = req.params;
    // const email = req.headers["email"];

    if (!id) {
      return res.status(400).json({ message: "LearningCard ID is required" });
    }

    // Optional but safe: validate ObjectId
    // if (!mongoose.Types.ObjectId.isValid(id)) {
    //   return res.status(400).json({ message: "Invalid LearningCard ID" });
    // }

    // Optional: restrict access by email
    const learningCard = await LearningCard.findOne({
      _id: id,
    });

    if (!learningCard) {
      return res.status(404).json({
        message: "LearningCard not found",
      });
    }

    res.status(200).json({ learningCard });
  } catch (error) {
    console.error("Error fetching LearningCard by ID:", error);
    res.status(500).json({
      message: "Error fetching LearningCard",
      error: error.message,
    });
  }
};

export const updateQuestionAnswers=async(req,res)=>{
  try{
      const {content}=req.body;
      const {id}=req.params;
      const parsedOutput=await geminiResponse(content);

      const updatedQA=await LearningCard.findByIdAndUpdate(
        id,
        {
          $addToSet: {
            questionAnswers: {
              $each: parsedOutput
            }
          }
        },
        { new: true }
      );
      
    res.status(200).json({
      success: true,
      data: updatedQA
    });

  }
  catch(error){
    res.status(500).json({
      success: false,
      message: "Failed to push array",
      error: error.message
    });
  }
}

export const deleteCardById=async(req,res)=>{
  try{
    const {id}=req.params;
    const deletedCard=await LearningCard.findByIdAndDelete(id);
    if (!deletedCard) {
      return res.status(404).json({
        success: false,
        message: "Card not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Card deleted successfully",
      data: deletedCard,
    });
  }
  catch(error){
    res.status(400).json({"message":"Something Went Wrong",error:error.message});
  }
}

export const updateLearningCard = async () => {
  try {

  } catch (error) {}
};
