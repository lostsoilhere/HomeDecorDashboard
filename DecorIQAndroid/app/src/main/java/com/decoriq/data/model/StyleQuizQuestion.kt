package com.decoriq.data.model

data class StyleQuizQuestion(
    val id: Int,
    val questionText: String,
    val imageOption1ResId: Int, // Using drawable resource ID for simplicity in MVP
    val styleTag1: String,
    val imageOption2ResId: Int, // Using drawable resource ID
    val styleTag2: String,
    // We could also have a single image with "Like/Dislike"
    // val singleImageResId: Int,
    // val associatedStyleTag: String,
    // val questionType: QuestionType // e.g. CHOOSE_ONE_OF_TWO, LIKE_DISLIKE
)

// enum class QuestionType {
//    CHOOSE_ONE_OF_TWO,
//    LIKE_DISLIKE
// }

// Predefined Style Tags (could also be an enum or a const list)
object StyleTags {
    const val MINIMALIST = "Minimalist"
    const val BOHO = "Boho"
    const val MODERN = "Modern"
    const val JAPANDI = "Japandi"
    const val TRADITIONAL = "Traditional"
    // Add more as needed
}
