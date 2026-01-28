# StudyBuddy AI 🎓

StudyBuddy AI is an interactive personal study assistant designed to help students learn more efficiently. By leveraging Google's Gemini API, it transforms raw class notes into structured summaries, key concepts, and interactive quizzes with personalized feedback.

## Features

- 📝 **Smart Summarization**: Instantly generates concise summaries of your lecture notes.
- 💡 **Key Concepts**: Identifies and highlights the most important terms and definitions.
- ❓ **Interactive Quiz**: Automatically creates a 5-question multiple-choice quiz to test your knowledge.
- 🤖 **AI Tutor Feedback**: Grades your quiz and provides encouraging, constructive feedback explaining any mistakes.

## Workflow

1.  **Input**: Paste your class notes or text material.
2.  **Process**: The AI analyzes the content to extract structure.
3.  **Study**: Review the generated summary and key concepts.
4.  **Quiz**: Take the quiz to test your retention.
5.  **Review**: Get instant results and detailed explanations.

## Tech Stack

- **Frontend**: React (ES Modules), Tailwind CSS
- **AI**: Google Gemini API (`@google/genai`)
- **Icons**: Lucide React
- **Tooling**: Zero-build setup using `importmap` and `esm.sh`

## Setup

1.  Clone this repository.
2.  Ensure you have a valid Google Gemini API Key.
3.  To run locally, you can serve the directory using a static file server (e.g., VS Code Live Server, `python3 -m http.server`, or `npx serve`).

*Note: This application requires an API key to function. In a production environment, ensure your API key is secured.*
