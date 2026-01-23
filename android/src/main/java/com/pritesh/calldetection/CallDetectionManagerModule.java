package com.pritesh.calldetection;

import android.content.Context;
import android.media.AudioManager;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

import java.util.HashMap;
import java.util.Map;

public class CallDetectionManagerModule extends ReactContextBaseJavaModule implements AudioManager.OnAudioFocusChangeListener {

    private ReactApplicationContext reactContext;
    private AudioManager audioManager;
    private CallStateUpdateActionModule jsModule;

    public CallDetectionManagerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "CallDetectionManagerAndroid";
    }

    @ReactMethod
    public void startListener() {
        if (audioManager == null) {
            audioManager = (AudioManager) this.reactContext.getSystemService(Context.AUDIO_SERVICE);
        }

        int result = audioManager.requestAudioFocus(
                this,
                AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN);

        if (result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            Log.d("CallDetectionManager", "Audio focus granted");
        } else {
            Log.d("CallDetectionManager", "Audio focus request failed");
        }
    }

    @ReactMethod
    public void stopListener() {
        if (audioManager != null) {
            audioManager.abandonAudioFocus(this);
            audioManager = null;
        }
    }

    @Override
    public void onAudioFocusChange(int focusChange) {
        switch (focusChange) {
            case AudioManager.AUDIOFOCUS_GAIN:
                Log.d("CallDetectionManager", "Audio focus gained");
                break;
            case AudioManager.AUDIOFOCUS_LOSS:
                Log.d("CallDetectionManager", "Audio focus lost");
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT:
                Log.d("CallDetectionManager", "Audio focus lost transiently");
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK:
                Log.d("CallDetectionManager", "Audio focus lost transiently can duck");
                break;
        }

        jsModule = this.reactContext.getJSModule(CallStateUpdateActionModule.class);
        jsModule.callStateUpdated("AudioFocusChange", String.valueOf(focusChange));
    }

    @Override
    public @NonNull
    Map<String, Object> getConstants() {
        Map<String, Object> map = new HashMap<>();
        return map;
    }
}
