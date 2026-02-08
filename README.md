# Serverless Image Processor
# Test edit


Design an event-driven architecture to resize and compress user uploads automatically using AWS Lambda/Functions.

---

## 🚀 What You Will Learn

- **Serverless Architecture**
- **Event-Driven Patterns**
- **AWS S3 Triggers**
- **Image Processing**

---

## 🎯 Final Deliverable

An **isolatable Lambda function** (and minimal test harness) that successfully resizes images uploaded to a *simulation* bucket and writes the processed images back to S3.

> ⚠️ Note: This repository contains the boilerplate and unit tests for running the function locally or in CI against a simulated S3 environment (SAM/LocalStack).

---

## 📁 Boilerplate Structure

- `template.yaml` — SAM / CloudFormation template describing the Lambda and S3 trigger.
- `tests/unit.test.js` — Unit tests for the Lambda handler and helper utilities.
- `functions/resize/index.js` — Lambda handler implementing image resize/compression logic.

---

## 🔧 Local Development & Testing

1. Install dependencies: `npm install` (or `yarn`).
2. Run unit tests: `npm test` (expects `tests/unit.test.js` to run under Jest/Mocha).
3. Simulate S3 events locally using SAM (`sam local invoke`) or LocalStack to validate end-to-end behavior.

---

## 💡 Tips

- Keep the image processing logic isolated so it can be unit-tested without S3.
- Use small, deterministic images in tests to keep test runs fast and reliable.

---

## Contributing

Bug reports and pull requests are welcome. Keep changes focused to a single responsibility and include/update unit tests.

---

**Happy hacking!** ✨
