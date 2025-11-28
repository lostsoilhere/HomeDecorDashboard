package com.decoriq.ui.stylequiz

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.ViewModelProvider
import com.decoriq.databinding.FragmentStyleQuizBinding

class StyleQuizFragment : Fragment() {

    private var _binding: FragmentStyleQuizBinding? = null
    private val binding get() = _binding!!

    private lateinit var styleQuizViewModel: StyleQuizViewModel

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStyleQuizBinding.inflate(inflater, container, false)
        styleQuizViewModel = ViewModelProvider(this).get(StyleQuizViewModel::class.java)

        styleQuizViewModel.text.observe(viewLifecycleOwner) {
            binding.textStyleQuiz.text = it
        }

        // Example: Set up a button to navigate to the next step (e.g., RoomInput or Moodboard)
        // findNavController().navigate(R.id.action_styleQuizFragment_to_roomInputFragment)

        return binding.root
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
