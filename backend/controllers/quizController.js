import Quiz from "../models/Quiz.js";
import User from "../models/User.js";
import { getChatCompletion, parseAIJson } from "../utils/groq.js";
import { recordActivity } from "../utils/gamification.js";

// @route POST /api/quiz/generate
export const generateQuiz = async (req, res, next) => {
  try {
    const { topic, difficulty = "medium" } = req.body;
    const numQuestions = Math.min(
      15,
      Math.max(3, Number(req.body.numQuestions) || 5)
    );

    if (!topic || !topic.trim()) {
      return res.status(400).json({
        message: "Please provide a topic",
      });
    }

    const prompt = `
Create a ${numQuestions}-question multiple-choice quiz about "${topic.trim()}".
Difficulty: ${difficulty}.

Return ONLY a valid JSON object.
Do not use markdown.
Do not use code fences.
Do not add any explanation before or after the JSON.

Use exactly this structure:

{
  "questions": [
    {
      "question": "Question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "correctAnswer": 0,
      "explanation": "Short explanation"
    }
  ]
}

Rules:
- There must be exactly ${numQuestions} questions.
- Every question must have exactly 4 options.
- correctAnswer must be 0, 1, 2, or 3.
- explanation must be a short string.
`;

    const raw = await getChatCompletion(
      [
        {
          role: "system",
          content:
            "You generate educational multiple-choice quizzes. Return only valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      {
        temperature: 0.1,
        max_tokens: 3500,
      }
    );

    console.log("Quiz AI response:", raw);

    let parsed;

    try {
      parsed = parseAIJson(raw);
    } catch (parseError) {
      console.error("Quiz JSON parse error:", parseError.message);
      return res.status(502).json({
        message:
          "AI returned an invalid quiz response. Please try generating the quiz again.",
      });
    }

    if (
      !parsed ||
      !Array.isArray(parsed.questions) ||
      parsed.questions.length !== numQuestions
    ) {
      console.error("Invalid quiz structure:", parsed);

      return res.status(502).json({
        message:
          "AI returned an incomplete quiz. Please try generating it again.",
      });
    }

    const validQuestions = parsed.questions.every((q) => {
      return (
        q &&
        typeof q.question === "string" &&
        q.question.trim().length > 0 &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.options.every(
          (option) =>
            typeof option === "string" && option.trim().length > 0
        ) &&
        Number.isInteger(q.correctAnswer) &&
        q.correctAnswer >= 0 &&
        q.correctAnswer <= 3 &&
        typeof q.explanation === "string"
      );
    });

    if (!validQuestions) {
      console.error("Invalid question format:", parsed.questions);

      return res.status(502).json({
        message:
          "AI returned an invalid quiz format. Please generate the quiz again.",
      });
    }

    const quiz = await Quiz.create({
      user: req.user._id,
      topic: topic.trim(),
      difficulty,
      questions: parsed.questions,
    });

    return res.status(201).json(quiz);
  } catch (error) {
    console.error("Quiz generation error:", error);
    next(error);
  }
};

// @route POST /api/quiz/:id/submit
export const submitQuiz = async (req, res, next) => {
  try {
    const { answers } = req.body;

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found",
      });
    }

    let score = 0;

    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) {
        score += 1;
      }
    });

    quiz.attempt = {
      answers,
      score,
      completedAt: new Date(),
    };

    await quiz.save();

    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        "stats.quizzesTaken": 1,
        "stats.totalCorrect": score,
        "stats.totalQuestions": quiz.questions.length,
      },
    });

    const pointsEarned = 10 + score * 2;

    const { stats, newlyUnlocked } = await recordActivity(
      req.user._id,
      pointsEarned
    );

    return res.json({
      score,
      total: quiz.questions.length,
      quiz,
      pointsEarned,
      totalPoints: stats.points,
      streak: stats.studyStreak,
      newlyUnlocked,
    });
  } catch (error) {
    console.error("Quiz submission error:", error);
    next(error);
  }
};

// @route GET /api/quiz
export const getQuizHistory = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({
      user: req.user._id,
    }).sort("-createdAt");

    return res.json(quizzes);
  } catch (error) {
    next(error);
  }
};

// @route GET /api/quiz/:id
export const getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found",
      });
    }

    return res.json(quiz);
  } catch (error) {
    next(error);
  }
};