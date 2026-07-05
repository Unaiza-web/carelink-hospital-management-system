const express = require("express");
const router = express.Router();

router.post("/message", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        message: "GROQ_API_KEY not found in .env",
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",

          temperature: 0.4,

          max_tokens: 700,

          messages: [
            {
              role: "system",
              content: `You are CareBot AI for CareLink Hospital Management System.

Responsibilities:
- Answer healthcare related questions.
- Suggest the correct hospital department.
- Help patients understand symptoms.
- Recommend booking appointments.
- Explain hospital services.
- Answer politely and professionally.
- Never claim to be a licensed doctor.
- Never give a final diagnosis.
- For emergency symptoms always advise immediate emergency care.

Available Departments:
• Cardiology
• Neurology
• Orthopedics
• Dermatology
• Pediatrics
• Gynecology
• Dentistry
• ENT
• General Physician
• Psychiatry

Always reply in the user's language.`,
            },

            ...messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(data);

      return res.status(response.status).json({
        message:
          data.error?.message || "Groq API request failed",
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(500).json({
        message: "No reply received from Groq.",
      });
    }

    res.json({
      reply,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;