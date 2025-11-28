package com.decoriq.ui.moodboard

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel

class MoodboardViewModel : ViewModel() {
    private val _text = MutableLiveData<String>().apply {
        value = "This is Moodboard/Layouts Fragment"
    }
    val text: LiveData<String> = _text
}
