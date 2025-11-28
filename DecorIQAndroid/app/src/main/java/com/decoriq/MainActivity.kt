package com.decoriq

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.navigation.NavController
import androidx.navigation.fragment.NavHostFragment
import androidx.navigation.ui.AppBarConfiguration
import androidx.navigation.ui.setupActionBarWithNavController
import androidx.navigation.ui.setupWithNavController
import com.decoriq.databinding.ActivityMainBinding // ViewBinding import
// import dagger.hilt.android.AndroidEntryPoint // Uncomment if using Hilt

// @AndroidEntryPoint // Uncomment if using Hilt
class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var navController: NavController

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupNavigation()
    }

    private fun setupNavigation() {
        val navHostFragment = supportFragmentManager
            .findFragmentById(R.id.nav_host_fragment_container) as NavHostFragment
        navController = navHostFragment.navController

        // Setup Action Bar with NavController (if you have a Toolbar defined in activity_main.xml)
        // You might want a Toolbar per fragment instead, or no global ActionBar.
        // For a NoActionBar theme, this won't do much unless you add a Toolbar manually.
        // val appBarConfiguration = AppBarConfiguration(
        //     setOf(
        //         R.id.homeFragment, R.id.layoutsFragment, R.id.cartFragment // Top-level destinations
        //     )
        // )
        // setupActionBarWithNavController(navController, appBarConfiguration)

        // Setup BottomNavigationView with NavController
        binding.bottomNavigationView.setupWithNavController(navController)

        // Optional: Handle reselection of bottom navigation items
        binding.bottomNavigationView.setOnItemReselectedListener { item ->
            // Pop back to the start destination of the current tab
            // to prevent creating a large back stack within each tab
            val reselectedNavController = (supportFragmentManager
                .findFragmentById(R.id.nav_host_fragment_container) as NavHostFragment)
                .navController

            reselectedNavController.popBackStack(item.itemId, false)

            // Or, if you want custom behavior on reselect:
            // when (item.itemId) {
            //     R.id.homeFragment -> { /* Scroll to top or refresh */ }
            //     // ... other items
            // }
        }
    }

    // Handle Up button navigation
    override fun onSupportNavigateUp(): Boolean {
        return navController.navigateUp() || super.onSupportNavigateUp()
    }
}
