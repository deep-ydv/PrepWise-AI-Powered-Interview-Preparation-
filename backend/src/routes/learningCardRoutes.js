
import { createLearningCard, deleteCardById, getAllLearningCards, getLearningCardById, updateQuestionAnswers } from "../controllers/learningCardController.js";

import express from "express";

const router=express.Router();

router.post("/",createLearningCard);

router.get("/",getAllLearningCards);
router.get("/:id",getLearningCardById);

router.patch("/update-qa/:id",updateQuestionAnswers);
router.delete("/delete/:id",deleteCardById);


export default router;