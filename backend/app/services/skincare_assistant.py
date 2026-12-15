
import os
from pathlib import Path

import numpy as np
from dotenv import load_dotenv
from google import genai
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# --------------------------------------------------
# 1. CONFIGURATION
# --------------------------------------------------

PROJECT_DIR = Path(__file__).resolve().parents[3]

load_dotenv(PROJECT_DIR / ".env", override=True)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is missing from the project .env file."
    )

client = genai.Client(api_key=GEMINI_API_KEY)


# --------------------------------------------------
# 2. SKINCARE KNOWLEDGE BASE
# --------------------------------------------------

skincare_knowledge = [
    {
        "id": "KB001",
        "topic": "Basic skincare routine",
        "content": """
        A basic skincare routine can include cleansing,
        moisturizing and sun protection.

        Use a gentle facial cleanser to remove dirt, oil
        and debris. Avoid harsh scrubbing.

        Apply moisturizer to help maintain skin hydration.
        Even oily skin may benefit from an appropriate
        lightweight moisturizer.

        During the day, use broad-spectrum sunscreen
        with SPF 30 or higher. Reapply approximately
        every two hours when outdoors, and after swimming
        or sweating.
        """,
        "source": "American Academy of Dermatology - Skin care on a budget",
        "url": "https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-budget"
    },
    {
        "id": "KB002",
        "topic": "Understanding skin types",
        "content": """
        Normal skin generally has balanced oil production.

        Dry skin may feel rough, flaky, tight or itchy.

        Oily skin often appears shiny or greasy because
        of increased surface oil.

        Combination skin has different characteristics
        in different facial areas. Some regions may be
        oily while other regions are dry or normal.

        Skin type cannot be reliably established from
        an ordinary photograph alone. A visual AI
        assessment is an estimate and should not replace
        professional assessment.
        """,
        "source": "American Academy of Dermatology - Skin care basics",
        "url": "https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-budget"
    },
    {
        "id": "KB003",
        "topic": "Moisturizers and hydration",
        "content": """
        Moisturizers help reduce water loss and maintain
        skin comfort.

        Creams and ointments are generally thicker than
        lotions and gels and may be more suitable for
        dry skin.

        Lightweight gels or oil-free formulations may
        suit some people with oily skin.

        People with acne-prone skin can look for
        non-comedogenic or oil-free moisturizers.

        Applying moisturizer after cleansing while
        the skin is slightly damp can help retain moisture.
        """,
        "source": "American Academy of Dermatology - How to pick the right moisturizer",
        "url": "https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer"
    },
    {
        "id": "KB004",
        "topic": "Acne-prone skin",
        "content": """
        Acne-prone skin benefits from gentle cleansing
        and avoiding aggressive scrubbing.

        Non-comedogenic products are designed to be
        less likely to clog pores.

        Moisturizer may still be useful for acne-prone
        skin, especially when acne treatments cause dryness.

        Benzoyl peroxide and salicylic acid are ingredients
        used in some acne products. They may cause
        irritation or dryness in some people.

        Persistent, painful, deep or scarring acne should
        be assessed by a qualified healthcare professional.
        """,
        "source": "American Academy of Dermatology - Acne and moisturizer",
        "url": "https://www.aad.org/public/diseases/acne/skin-care/moisturizer"
    },
    {
        "id": "KB005",
        "topic": "Sunscreen and sun protection",
        "content": """
        Broad-spectrum sunscreen protects against
        UVA and UVB radiation.

        Dermatologists recommend broad-spectrum
        sunscreen with SPF 30 or higher.

        Reapply approximately every two hours outdoors
        and after swimming or sweating.

        Shade, protective clothing and hats provide
        additional sun protection.

        Sunscreen is important across different skin
        tones and skin types.
        """,
        "source": "American Academy of Dermatology - Healthier-looking skin",
        "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/routine/healthier-looking-skin"
    },
    {
        "id": "KB006",
        "topic": "Retinoids and active ingredients",
        "content": """
        Retinoids are vitamin A derivatives used in
        certain skincare and acne treatments.

        Retinol is one type of retinoid.

        Retinoids can cause dryness, irritation and
        increased sensitivity to sunlight.

        People considering retinoids should introduce
        products cautiously and seek professional
        guidance when necessary.

        Retinoids should not be used during pregnancy.
        Anyone who is pregnant or planning pregnancy
        should discuss skincare ingredients with a
        qualified healthcare professional.
        """,
        "source": "American Academy of Dermatology - Retinoid or retinol",
        "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol"
    }
]


# --------------------------------------------------
# 3. PREPARE DOCUMENTS FOR RETRIEVAL
# --------------------------------------------------

knowledge_texts = [
    item["topic"] + " " + item["content"]
    for item in skincare_knowledge
]

vectorizer = TfidfVectorizer(
    stop_words="english",
    ngram_range=(1, 2)
)

knowledge_vectors = vectorizer.fit_transform(
    knowledge_texts
)


# --------------------------------------------------
# 4. RETRIEVE RELEVANT KNOWLEDGE
# --------------------------------------------------

def retrieve_skincare_knowledge(question, top_k=3):

    question_vector = vectorizer.transform([question])

    similarities = cosine_similarity(
        question_vector,
        knowledge_vectors
    )[0]

    ranked_indices = np.argsort(similarities)[::-1]

    results = []

    for index in ranked_indices[:top_k]:

        if similarities[index] <= 0:
            continue

        document = skincare_knowledge[index].copy()

        document["similarity"] = float(
            similarities[index]
        )

        results.append(document)

    return results


# --------------------------------------------------
# 5. CONVERSATION MEMORY
# --------------------------------------------------

# Each conversation ID has its own history.
# This is temporary in-memory storage.

conversation_histories = {}


# --------------------------------------------------
# 6. AI SKINCARE ASSISTANT
# --------------------------------------------------

def ask_dermasense(question, conversation_id):

    if not isinstance(question, str) or not question.strip():
        raise ValueError("Please enter a skincare question.")

    if not isinstance(conversation_id, str) or not conversation_id.strip():
        raise ValueError("A valid conversation ID is required.")

    question = question.strip()
    conversation_id = conversation_id.strip()

    retrieved_documents = retrieve_skincare_knowledge(
        question,
        top_k=3
    )

    if retrieved_documents:

        knowledge_context = "\n\n".join(
            [
                f"TOPIC: {doc['topic']}\n"
                f"INFORMATION: {doc['content']}"
                for doc in retrieved_documents
            ]
        )

    else:
        knowledge_context = (
            "No directly relevant document was retrieved. "
            "Clearly distinguish general information from "
            "information supported by the knowledge base."
        )

    history = conversation_histories.setdefault(
        conversation_id,
        []
    )

    conversation_context = ""

    for turn in history[-6:]:
        conversation_context += (
            f"\n{turn['role'].upper()}: {turn['content']}\n"
        )

    prompt = f"""
You are DERMA-SENSE AI, a responsible skincare assistant.

YOUR RESPONSIBILITIES:
1. Answer skincare questions clearly and helpfully.
2. Explain skincare routines and ingredients.
3. Give practical, conservative skincare guidance.
4. Remember the conversation context for follow-up questions.
5. Never claim to diagnose a skin disease.
6. Never claim that an ordinary facial photograph
   measures hydration, sebum or other biological properties.
7. Do not invent scientific facts or sources.
8. Do not recommend prescription medicines or prescribe
   treatments.
9. Advise professional medical assessment for persistent,
   severe, painful or concerning skin problems.
10. If information is insufficient, say so.

IMPORTANT SAFETY:
- Do not encourage combining multiple strong active
  ingredients without appropriate guidance.
- Do not recommend retinoids during pregnancy.
- Do not promise that a product will cure a condition.
- Do not treat retrieved information as a substitute
  for professional medical advice.

RETRIEVED SKINCARE KNOWLEDGE:
{knowledge_context}

RECENT CONVERSATION:
{conversation_context}

CURRENT USER QUESTION:
{question}

Answer in a friendly, clear and practical manner.
Use headings or bullet points when useful.
If the retrieved knowledge does not answer the question,
be transparent about that limitation.
"""

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    answer = response.text

    if not answer:
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    history.append({
        "role": "user",
        "content": question
    })

    history.append({
        "role": "assistant",
        "content": answer
    })

    # Keep conversation memory bounded.
    conversation_histories[conversation_id] = history[-20:]

    sources = [
        {
            "id": document["id"],
            "topic": document["topic"],
            "source": document["source"],
            "url": document["url"]
        }
        for document in retrieved_documents
    ]

    return {
        "success": True,
        "answer": answer,
        "conversation_id": conversation_id,
        "sources": sources,
        "retrieved_documents": len(retrieved_documents)
    }


print("DERMA-SENSE AI RAG SERVICE READY")
print("Knowledge documents:", len(skincare_knowledge))
print("Vector shape:", knowledge_vectors.shape)
print("Retrieval method: TF-IDF")
print("AI model:", GEMINI_MODEL)
