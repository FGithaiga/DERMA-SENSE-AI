
import os
from pathlib import Path

import numpy as np
from dotenv import load_dotenv
from google import genai
from google.genai import types
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# ==================================================
# 1. CONFIGURATION
# ==================================================

PROJECT_DIR = Path(__file__).resolve().parents[3]
load_dotenv(PROJECT_DIR / ".env", override=True)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing from .env.")

client = genai.Client(api_key=GEMINI_API_KEY)

MAX_OUTPUT_TOKENS = 500
HISTORY_TURNS = 4
RETRIEVAL_TOP_K = 2


# ==================================================
# 2. SKINCARE KNOWLEDGE BASE
# ==================================================

skincare_knowledge = [
    {
        "id": "KB001",
        "topic": "Basic skincare routine",
        "content": """
A basic skincare routine includes cleansing,
moisturizing and sun protection.

Use a gentle facial cleanser to remove dirt,
oil and debris. Avoid harsh scrubbing.

Apply moisturizer to maintain skin hydration.
Even oily skin may benefit from a lightweight
moisturizer.

During the day, use broad-spectrum sunscreen
with SPF 30 or higher. Reapply approximately
every two hours when outdoors and after swimming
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
in different facial areas.

Skin type cannot be reliably established from
an ordinary photograph alone. AI assessment
is an estimate, not a clinical diagnosis.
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
lotions and gels and may be suitable for dry skin.

Lightweight gels or oil-free formulations may
suit some people with oily skin.

People with acne-prone skin can look for
non-comedogenic moisturizers.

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

Moisturizer may still be useful for acne-prone skin.

Benzoyl peroxide and salicylic acid are ingredients
used in some acne products. They may cause
irritation or dryness.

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

Sunscreen is important across different
skin tones and skin types.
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
should discuss skincare ingredients with
a qualified healthcare professional.
""",
        "source": "American Academy of Dermatology - Retinoid or retinol",
        "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol"
    }
]


# ==================================================
# 3. PREPARE KNOWLEDGE RETRIEVAL
# ==================================================

knowledge_texts = [
    item["topic"] + " " + item["content"]
    for item in skincare_knowledge
]

vectorizer = TfidfVectorizer(
    stop_words="english",
    ngram_range=(1, 2)
)

knowledge_vectors = vectorizer.fit_transform(knowledge_texts)


# ==================================================
# 4. RETRIEVE RELEVANT KNOWLEDGE
# ==================================================

def retrieve_skincare_knowledge(question, top_k=RETRIEVAL_TOP_K):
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
        document["similarity"] = float(similarities[index])
        results.append(document)

    return results


# ==================================================
# 5. USER-ISOLATED CONVERSATION MEMORY
# ==================================================

conversation_histories = {}


def get_conversation_key(user_id, conversation_id):
    return f"{user_id}:{conversation_id}"


def clear_conversation_history(user_id, conversation_id):
    key = get_conversation_key(user_id, conversation_id)
    conversation_histories.pop(key, None)


# ==================================================
# 6. SKIN PROFILE CONTEXT
# ==================================================

def build_skin_profile_context(skin_profile):
    if not skin_profile:
        return "No saved skin assessment is available."

    profile_lines = [
        f"Recorded skin type: {skin_profile.get('predicted_skin_type', 'unknown')}",
        f"Assessment method: {skin_profile.get('assessment_method', 'unknown')}",
        f"Assessment date: {skin_profile.get('assessment_date', 'unknown')}",
        f"Recorded concerns: {skin_profile.get('concerns') or 'None'}",
        f"Selected facial regions: {skin_profile.get('affected_regions') or 'None'}"
    ]

    probabilities = skin_profile.get("probabilities") or {}
    if probabilities:
        profile_lines.append(f"Prediction probabilities: {probabilities}")

    notes = skin_profile.get("notes", "")
    if notes:
        profile_lines.append(f"Assessment notes: {notes}")

    profile_lines.append(
        "This is historical assessment information, not a medical diagnosis. "
        "Prioritize updated information supplied by the user."
    )

    return "\n".join(profile_lines)


# ==================================================
# 7. CONVERSATION CONTEXT
# ==================================================

def build_conversation_context(history):
    recent_history = history[-(HISTORY_TURNS * 2):]

    if not recent_history:
        return "No previous conversation."

    return "\n".join(
        f"{turn['role'].upper()}: {turn['content']}"
        for turn in recent_history
    )


# ==================================================
# 8. STREAM LUMI'S RESPONSE
# ==================================================

def stream_dermasense(
    question,
    conversation_id,
    user_id,
    skin_profile=None
):
    if not isinstance(question, str) or not question.strip():
        raise ValueError("Please enter a skincare question.")

    if not isinstance(conversation_id, str) or not conversation_id.strip():
        raise ValueError("A valid conversation ID is required.")

    if not isinstance(user_id, str) or not user_id.strip():
        raise ValueError("A valid authenticated user is required.")

    question = question.strip()
    conversation_id = conversation_id.strip()
    user_id = user_id.strip()

    # Retrieve knowledge.
    retrieved_documents = retrieve_skincare_knowledge(
        question,
        top_k=RETRIEVAL_TOP_K
    )

    if retrieved_documents:
        knowledge_context = "\n\n".join(
            f"TOPIC: {doc['topic']}\nINFORMATION: {doc['content']}"
            for doc in retrieved_documents
        )
    else:
        knowledge_context = (
            "No directly relevant knowledge document was retrieved. "
            "Be transparent about this."
        )

    # Retrieve user-specific history.
    conversation_key = get_conversation_key(
        user_id,
        conversation_id
    )

    history = conversation_histories.setdefault(
        conversation_key,
        []
    )

    conversation_context = build_conversation_context(history)
    skin_profile_context = build_skin_profile_context(skin_profile)

    # Build concise prompt.
    prompt = f"""
You are Lumi, the friendly skincare assistant for DERMA-SENSE AI.

PERSONALITY:
Warm, approachable, knowledgeable, respectful, inclusive and non-judgmental.

INSTRUCTIONS:
- Answer the user's actual question directly.
- Use simple, understandable language.
- Give practical, conservative skincare guidance.
- Personalize answers using the saved skin assessment when relevant.
- Remember recent conversation context.
- Never diagnose skin diseases or prescribe medication.
- Never invent scientific facts, products or sources.
- Clearly communicate uncertainty.
- Do not expose another user's information.

SAFETY:
- Do not recommend retinoids during pregnancy.
- Do not promise products will cure conditions.
- Recommend professional assessment for persistent, severe,
  painful or concerning skin problems.
- Be cautious about allergies, pregnancy and ingredient interactions.
- Do not present skincare guidance as medical care.

SAVED SKIN PROFILE:
{skin_profile_context}

RELEVANT SKINCARE KNOWLEDGE:
{knowledge_context}

RECENT CONVERSATION:
{conversation_context}

CURRENT QUESTION:
{question}

RESPONSE STYLE:
- Answer the question first.
- Use short paragraphs and bullet points when useful.
- Keep ordinary answers concise.
- Do not repeat the welcome message.
- Do not unnecessarily repeat previous answers.
"""

    # Stream Gemini output.
    generation_start = __import__("time").perf_counter()
    answer_parts = []

    try:
        response_stream = client.models.generate_content_stream(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                thinking_config=types.ThinkingConfig(
                    thinking_level="LOW"
                ),
                max_output_tokens=MAX_OUTPUT_TOKENS,
                temperature=0.5
            )
        )

        for chunk in response_stream:
            text = chunk.text

            if text:
                answer_parts.append(text)
                yield {
                    "type": "token",
                    "text": text
                }

    except Exception:
        raise

    answer = "".join(answer_parts).strip()

    if not answer:
        raise RuntimeError("Gemini returned an empty response.")

    # Save history after successful generation.
    history.append({
        "role": "user",
        "content": question
    })

    history.append({
        "role": "assistant",
        "content": answer
    })

    conversation_histories[conversation_key] = history[-20:]

    generation_time = __import__("time").perf_counter() - generation_start

    print(f"Lumi Gemini streaming time: {generation_time:.2f} seconds")

    sources = [
        {
            "id": document["id"],
            "topic": document["topic"],
            "source": document["source"],
            "url": document["url"]
        }
        for document in retrieved_documents
    ]

    yield {
        "type": "done",
        "conversation_id": conversation_id,
        "sources": sources,
        "retrieved_documents": len(retrieved_documents)
    }


# ==================================================
# 9. SERVICE STATUS
# ==================================================

print("DERMA-SENSE AI RAG SERVICE READY")
print("Knowledge documents:", len(skincare_knowledge))
print("Retrieval method: TF-IDF")
print("Personalization: Authenticated user assessment")
print("Conversation memory: User-isolated")
print("Response delivery: Gemini streaming")
print("AI model:", GEMINI_MODEL)
