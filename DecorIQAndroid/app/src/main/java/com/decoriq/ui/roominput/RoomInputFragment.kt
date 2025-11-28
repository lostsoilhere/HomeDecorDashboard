package com.decoriq.ui.roominput

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.ViewModelProvider
import com.decoriq.databinding.FragmentRoomInputBinding

class RoomInputFragment : Fragment() {

    private var _binding: FragmentRoomInputBinding? = null
    private val binding get() = _binding!!

    private lateinit var roomInputViewModel: RoomInputViewModel

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentRoomInputBinding.inflate(inflater, container, false)
        roomInputViewModel = ViewModelProvider(this).get(RoomInputViewModel::class.java)

        roomInputViewModel.text.observe(viewLifecycleOwner) {
            binding.textRoomInput.text = it
        }
        return binding.root
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
