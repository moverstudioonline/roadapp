package com.application.radriver.services;

import android.app.Service;
import android.content.Intent;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;
import android.util.Log;
import com.application.radriver.R;
import com.application.radriver.ui.NotificationFactory;
import com.application.radriver.utils.Constants;

/* JADX INFO: loaded from: classes.dex */
public class LocationService extends Service implements LocationListener {
    private static final String TAG = "LocationService";
    private Intent data;
    private Location location;
    private LocationManager locationManager;
    private NotificationFactory notificationFactory;

    @Override // android.location.LocationListener
    public void onStatusChanged(String str, int i, Bundle bundle) {
    }

    @Override // android.app.Service
    public void onCreate() {
        super.onCreate();
        startForeground(NotificationFactory.getNotificationId(), NotificationFactory.getNotification(this, true));
    }

    @Override // android.app.Service
    public IBinder onBind(Intent intent) {
        throw new UnsupportedOperationException("Not yet implemented");
    }

    @Override // android.app.Service
    public int onStartCommand(Intent intent, int i, int i2) {
        LocationService locationService;
        this.data = intent;
        LocationManager locationManager = (LocationManager) getSystemService("location");
        this.locationManager = locationManager;
        if (locationManager != null) {
            locationService = this;
            locationManager.requestLocationUpdates("gps", 3000L, 0.0f, locationService, Looper.myLooper());
        } else {
            locationService = this;
        }
        locationService.notificationFactory = new NotificationFactory(this);
        return super.onStartCommand(intent, i, i2);
    }

    @Override // android.app.Service
    public void onDestroy() {
        super.onDestroy();
        if (this.location != null) {
            sendLocation(Constants.ACTION_SEND_LAST_LOCATION);
        }
        LocationManager locationManager = this.locationManager;
        if (locationManager != null) {
            locationManager.removeUpdates(this);
        }
        stopForeground(true);
        hideGpsDisabledNotification();
    }

    @Override // android.location.LocationListener
    public void onLocationChanged(Location location) {
        this.location = location;
        sendLocation(Constants.ACTION_SEND_LOCATION);
    }

    @Override // android.location.LocationListener
    public void onProviderEnabled(String str) {
        hideGpsDisabledNotification();
        Log.d(TAG, str + " started working.");
    }

    @Override // android.location.LocationListener
    public void onProviderDisabled(String str) {
        this.notificationFactory.notify(Constants.NOTIFICATION_GPS_DISABLED_ID, this.data.getStringExtra(String.valueOf(R.string.app_name)), this.data.getStringExtra(String.valueOf(R.string.gps_is_turned_off)), true, true, Constants.NOTIFICATION_LOCATION_GROUP_ID);
        Log.d(TAG, str + " stopped working.");
    }

    public void sendLocation(String str) {
        Intent intent = new Intent();
        intent.setAction(str).putExtra(Constants.LOCATION_KEY, this.location);
        sendBroadcast(intent);
        Log.d(TAG, "Location: lat -> " + this.location.getLatitude() + " lon -> " + this.location.getLongitude() + " ang -> " + this.location.getBearing() + " speed -> " + this.location.getSpeed() + " accuracy -> " + this.location.getAccuracy());
    }

    public void hideGpsDisabledNotification() {
        this.notificationFactory.hide(Constants.NOTIFICATION_GPS_DISABLED_ID);
    }
}
