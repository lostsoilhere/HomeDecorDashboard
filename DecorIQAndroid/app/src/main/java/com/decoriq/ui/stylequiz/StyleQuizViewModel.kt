package com.decoriq.ui.stylequiz

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import com.decoriq.R // Required for drawable resources
import com.decoriq.data.model.StyleQuizQuestion
import com.decoriq.data.model.StyleTags

class StyleQuizViewModel : ViewModel() {

    private val _currentQuestion = MutableLiveData<StyleQuizQuestion>()
    val currentQuestion: LiveData<StyleQuizQuestion> = _currentQuestion

    private val _quizCompleted = MutableLiveData<Boolean>(false)
    val quizCompleted: LiveData<Boolean> = _quizCompleted

    private val _determinedStyle = MutableLiveData<String?>()
    val determinedStyle: LiveData<String?> = _determinedStyle

    private var questionIndex = 0
    private val questions: List<StyleQuizQuestion> = loadQuestions()
    private val styleScores = mutableMapOf<String, Int>()

    init {
        // Initialize scores for all known styles
        StyleTags::class.java.fields.forEach { field ->
            if (field.type == String::class.java) {
                styleScores[field.get(null) as String] = 0
            }
        }
        loadNextQuestion()
    }

    private fun loadQuestions(): List<StyleQuizQuestion> {
        // For MVP, hardcode questions. Later, these could come from a repository.
        // Ensure you have placeholder drawables: ic_placeholder_style_1, ic_placeholder_style_2 etc.
        return listOf(
            StyleQuizQuestion(1, "Which living room feels more like you?",
                R.drawable.ic_placeholder_style_1, StyleTags.MODERN, // Replace with actual drawable
                R.drawable.ic_placeholder_style_2, StyleTags.BOHO // Replace with actual drawable
            ),
            StyleQuizQuestion(2, "Pick a bedroom vibe:",
                R.drawable.ic_placeholder_style_3, StyleTags.MINIMALIST, // Replace with actual drawable
                R.drawable.ic_placeholder_style_4, StyleTags.JAPANDI // Replace with actual drawable
            ),
            StyleQuizQuestion(3, "Which dining area appeals more?",
                R.drawable.ic_placeholder_style_5, StyleTags.TRADITIONAL, // Replace with actual drawable
                R.drawable.ic_placeholder_style_6, StyleTags.MODERN // Replace with actual drawable
            ),
            StyleQuizQuestion(4, "Choose a cozy corner:",
                R.drawable.ic_placeholder_style_1, StyleTags.BOHO, // Replace with actual drawable
                R.drawable.ic_placeholder_style_3, StyleTags.MINIMALIST // Replace with actual drawable
            )
        )
    }

    fun answerQuestion(chosenStyleTag: String) {
        // Increment score for the chosen style
        styleScores[chosenStyleTag] = (styleScores[chosenStyleTag] ?: 0) + 1

        // If the question had two options, and one was chosen,
        // you might also consider decrementing the other or just ignoring it.
        // For simplicity, we only increment the chosen one.

        loadNextQuestion()
    }

    private fun loadNextQuestion() {
        if (questionIndex < questions.size) {
            _currentQuestion.value = questions[questionIndex]
            questionIndex++
        } else {
            completeQuiz()
        }
    }

    private fun completeQuiz() {
        // Determine the style with the highest score
        val topStyle = styleScores.maxByOrNull { it.value }
        _determinedStyle.value = topStyle?.key
        _quizCompleted.value = true
        // You could also store this preference in SharedPreferences via a repository here.
    }

    fun restartQuiz() {
        questionIndex = 0
        styleScores.replaceAll { _, _ -> 0 } // Reset scores
        _determinedStyle.value = null
        _quizCompleted.value = false
        loadNextQuestion()
    }
}
