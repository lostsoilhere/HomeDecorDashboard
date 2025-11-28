package com.decoriq.ui.moodboard

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.ViewModelProvider
import com.decoriq.databinding.FragmentMoodboardBinding

class MoodboardFragment : Fragment() {

    private var _binding: FragmentMoodboardBinding? = null
    private val binding get() = _binding!!

    private lateinit var moodboardViewModel: MoodboardViewModel

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentMoodboardBinding.inflate(inflater, container, false)
        moodboardViewModel = ViewModelProvider(this).get(MoodboardViewModel::class.java)

        moodboardViewModel.text.observe(viewLifecycleOwner) {
            binding.textMoodboard.text = it
        }
        return binding.root
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
