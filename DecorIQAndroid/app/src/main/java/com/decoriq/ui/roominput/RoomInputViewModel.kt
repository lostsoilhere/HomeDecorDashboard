package com.decoriq.ui.roominput

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel

class RoomInputViewModel : ViewModel() {
    private val _text = MutableLiveData<String>().apply {
        value = "This is Room Input / New Design Fragment"
    }
    val text: LiveData<String> = _text
}
