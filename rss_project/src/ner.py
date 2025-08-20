import spacy
from collections import defaultdict
import logging

class EntityRecognizer:
    def __init__(self):
        try:
            self.nlp = spacy.load("en_core_web_sm", disable=["tagger", "parser", "lemmatizer"])
            logging.info("Entity Recognizer initialized with spaCy.")
        except Exception as e:
            logging.error(f"Error initializing Entity Recognizer: {e}")
            # Depending on the desired behavior, you might want to exit or handle this differently.
            # For now, we'll let the exception propagate.
            raise

    def process_text(self, text):
        if not text:
            return {}

        doc = self.nlp(text)
        entities = defaultdict(list)

        for ent in doc.ents:
            if ent.label_ in ["ORG", "PERSON", "GPE", "PRODUCT", "MONEY"]:
                if ent.text not in entities[ent.label_]:
                    entities[ent.label_].append(ent.text)

        return dict(entities)
