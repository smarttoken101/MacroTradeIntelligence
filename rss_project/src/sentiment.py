import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import logging

class SentimentAnalyzer:
    def __init__(self):
        self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
        model_name = "ProsusAI/finbert"

        try:
            self.tokenizer = AutoTokenizer.from_pretrained(model_name)
            self.model = AutoModelForSequenceClassification.from_pretrained(model_name).to(self.device)
            logging.info("Sentiment analyzer initialized.")
        except Exception as e:
            logging.error(f"Error initializing sentiment analyzer: {e}")
            raise

    def analyze(self, text):
        if not text or len(text.strip()) == 0:
            return {"label": "neutral", "score": 0.0}

        try:
            max_length = 512
            text = text[:10000]

            inputs = self.tokenizer(
                text,
                return_tensors="pt",
                max_length=max_length,
                truncation=True,
                padding='max_length'
            ).to(self.device)

            with torch.no_grad():
                outputs = self.model(**inputs)

            scores = torch.nn.functional.softmax(outputs.logits, dim=-1)
            predicted_class = torch.argmax(scores, dim=-1).item()
            confidence = scores[0][predicted_class].item()

            labels = [self.model.config.id2label[i] for i in range(self.model.config.num_labels)]
            label = labels[predicted_class]

            return {"label": label.lower(), "score": float(confidence)}

        except Exception as e:
            logging.error(f"Error in sentiment analysis: {e}")
            return {"label": "error", "score": 0.0}
