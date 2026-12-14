# EduBridge NEET bank (2500)

Files
- neet_questions.json : questions only. Safe to ship to the app. No answers.
- neet_answer_key.json : {id: correct option index 0-3}. Keep server-side only.
- neet_review_with_answers.csv / .json : same questions with the correct option marked, for teacher review.
- image_manifest.csv / .json : one row per diagram question: path, full figure description, what the figure must show.
- VALIDATION_REPORT.md : checks run, counts, and limits.

Question fields
id, exam, subject (Physics/Chemistry/Biology), section (physics/chemistry/botany/zoology), unit (official NEET 2025 unit name), unitNo, chapter, ncertClass, topic, type, skill, difficulty, expectedTimeSec, question, options[4], image (path or null), imageStatus ("pending" until the image exists), status ("unreviewed"), source, tags.

Rules for the app
1. Serve only questions with status other than "unreviewed" once reviewed, and image == null or imageStatus == "ready".
2. Check the answer on the server using neet_answer_key.json.
3. Keep a per-student seen list so a retake never repeats a question.
