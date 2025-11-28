package com.decoriq

import android.app.Application
// import dagger.hilt.android.HiltAndroidApp // Uncomment if using Hilt

// @HiltAndroidApp // Uncomment if using Hilt
class DecorIQApplication : Application() {

    override fun onCreate() {
        super.onCreate()

        // Initialize Application-wide libraries here
        // For example:
        // if (BuildConfig.DEBUG) {
        //     Timber.plant(Timber.DebugTree())
        // }
        // initializeHilt() // If Hilt is used
    }

    // private fun initializeHilt() {
    //     // Hilt setup if not using @HiltAndroidApp for some reason
    // }
}
