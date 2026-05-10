package com.application.radriver.views.main;

import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Bitmap;
import android.location.Location;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.view.accessibility.AccessibilityEventCompat;
import com.androidnetworking.AndroidNetworking;
import com.androidnetworking.common.ANRequest;
import com.androidnetworking.common.Priority;
import com.androidnetworking.error.ANError;
import com.androidnetworking.interfaces.BitmapRequestListener;
import com.androidnetworking.interfaces.JSONObjectRequestListener;
import com.application.radriver.R;
import com.application.radriver.models.CurrentState;
import com.application.radriver.models.Truck;
import com.application.radriver.utils.Constants;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.base.BasePresenter;
import com.application.radriver.views.login.LoginActivity;
import com.auth0.android.jwt.JWT;
import com.google.common.net.HttpHeaders;
import com.google.gson.Gson;
import com.karumi.dexter.PermissionToken;
import com.karumi.dexter.listener.PermissionDeniedResponse;
import com.mikepenz.materialdrawer.Drawer;
import com.orhanobut.hawk.Hawk;
import java.util.Calendar;
import java.util.Date;
import java.util.Objects;
import org.json.JSONException;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class MainPresenter extends BasePresenter {
    private static final String TAG = "MainPresenter";
    private MainActivity activity;
    private Drawer drawer;
    private boolean isDriverFree;
    private boolean isDriverPowerChanged;
    private boolean isDriverStatusChanged;
    private boolean isDriverWorking;
    private boolean isLocationCallbackSet;
    private boolean isLocationWorking;
    private Location lastLocation;
    private Truck truck;
    private String userToken;
    private Date userTokenExpireDate;
    private MainView view;

    private double deg2rad(double d) {
        return (d * 3.141592653589793d) / 180.0d;
    }

    private double rad2deg(double d) {
        return (d * 180.0d) / 3.141592653589793d;
    }

    public void processActivityPaused() {
    }

    MainPresenter(MainActivity mainActivity, MainView mainView) {
        super(mainActivity);
        this.isLocationWorking = false;
        this.isDriverWorking = false;
        this.isDriverFree = true;
        this.isDriverPowerChanged = false;
        this.isDriverStatusChanged = false;
        this.isLocationCallbackSet = false;
        this.activity = mainActivity;
        this.view = mainView;
        mainView.setPresenter(this);
        if (Hawk.contains(Constants.CURRENT_STATE_KEY)) {
            this.isLocationCallbackSet = true;
        }
    }

    public MainView getView() {
        return this.view;
    }

    public void start() {
        this.userToken = (String) Hawk.get(Constants.USER_TOKEN_KEY);
        this.userTokenExpireDate = (Date) Hawk.get(Constants.USER_TOKEN_EXPIRE_DATE_KEY);
        getUserData();
        if (checkPermissions("android.permission.ACCESS_FINE_LOCATION")) {
            return;
        }
        this.activity.requestPermissions();
    }

    public void getUserData() {
        AndroidNetworking.get("https://road-assistance.bg:9012/api/v1/auth/me").addHeaders("x-access-token", this.userToken).setPriority(Priority.MEDIUM).build().getAsJSONObject(new JSONObjectRequestListener() { // from class: com.application.radriver.views.main.MainPresenter.1
            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onResponse(JSONObject jSONObject) {
                try {
                    Gson gson = new Gson();
                    JSONObject jSONObject2 = jSONObject.getJSONObject("data");
                    MainPresenter.this.truck = (Truck) gson.fromJson(Functions.getCamelCaseKeyObject(jSONObject2).toString(), Truck.class);
                    Hawk.put(Constants.TRUCK_KEY, MainPresenter.this.truck);
                    if (Hawk.contains(Constants.CURRENT_STATE_KEY)) {
                        MainPresenter.this.view.loadUiState((CurrentState) Hawk.get(Constants.CURRENT_STATE_KEY));
                    }
                    if (MainPresenter.this.truck.getLogoUrl() == null) {
                        MainPresenter.this.activity.setupDrawer();
                    } else {
                        MainPresenter mainPresenter = MainPresenter.this;
                        mainPresenter.getProfilePicture(mainPresenter.truck.getLogoUrl());
                    }
                    MainPresenter.this.activity.hideLoader();
                } catch (JSONException e) {
                    Log.e(MainPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                }
            }

            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onError(ANError aNError) {
                Log.e(MainPresenter.TAG, aNError.getErrorBody());
                try {
                    Functions.showLongMsg(MainPresenter.this.context, new JSONObject(aNError.getErrorBody()).getString("message"));
                    Hawk.deleteAll();
                    MainPresenter.this.activity.navigateToActivity(LoginActivity.class, MainPresenter.this.context);
                } catch (JSONException e) {
                    Log.e(MainPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                }
                MainPresenter.this.activity.hideLoader();
            }
        });
    }

    public void getProfilePicture(String str) {
        AndroidNetworking.get(str).setPriority(Priority.MEDIUM).setBitmapConfig(Bitmap.Config.ARGB_8888).build().getAsBitmap(new BitmapRequestListener() { // from class: com.application.radriver.views.main.MainPresenter.2
            @Override // com.androidnetworking.interfaces.BitmapRequestListener
            public void onResponse(Bitmap bitmap) {
                Log.d(MainPresenter.TAG, "Successfully downloaded image.");
                MainPresenter.this.truck.setLogoBitmap(bitmap);
                Hawk.put(Constants.TRUCK_KEY, MainPresenter.this.truck);
                MainPresenter.this.activity.setupDrawer();
            }

            @Override // com.androidnetworking.interfaces.BitmapRequestListener
            public void onError(ANError aNError) {
                Log.e(MainPresenter.TAG, aNError.getMessage());
                Hawk.put(Constants.TRUCK_KEY, MainPresenter.this.truck);
                MainPresenter.this.activity.setupDrawer();
            }
        });
    }

    public void sendLocation(Location location) {
        Location location2;
        boolean z = location != null && (this.lastLocation == null || location.getTime() - this.lastLocation.getTime() >= 3000 || location.distanceTo(this.lastLocation) >= 0.0f || Math.abs(location.getBearing() - this.lastLocation.getBearing()) >= 0.0f);
        if (this.userTokenExpireDate.compareTo(new Date()) == 0) {
            processTokenExpiration();
            return;
        }
        if (z && ((location2 = this.lastLocation) == null || location2.getBearing() != location.getBearing())) {
            this.view.rotateRoadAssistance(location.getBearing());
        }
        this.lastLocation = location;
        ANRequest.PutRequestBuilder putRequestBuilder = (ANRequest.PutRequestBuilder) AndroidNetworking.put("https://road-assistance.bg:9012/api/v1/truck/" + this.truck.getId()).addHeaders("x-access-token", this.userToken).addHeaders(HttpHeaders.CONTENT_TYPE, "application/x-www-form-urlencoded").addQueryParameter("hl", this.displayLanguage);
        if (z) {
            putRequestBuilder.addBodyParameter("lat", String.valueOf(location.getLatitude()));
            putRequestBuilder.addBodyParameter("lng", String.valueOf(location.getLongitude()));
            putRequestBuilder.addBodyParameter("angle", String.valueOf((int) location.getBearing()));
        }
        if (this.isDriverPowerChanged) {
            putRequestBuilder.addBodyParameter("power", this.isDriverWorking ? "1" : "0");
            putRequestBuilder.addBodyParameter(NotificationCompat.CATEGORY_STATUS, this.isDriverFree ? "1" : "0");
            this.isDriverPowerChanged = false;
        }
        if (this.isDriverStatusChanged) {
            putRequestBuilder.addBodyParameter(NotificationCompat.CATEGORY_STATUS, this.isDriverFree ? "1" : "0");
            this.isDriverStatusChanged = false;
        }
        putRequestBuilder.build().getAsJSONObject(new JSONObjectRequestListener() { // from class: com.application.radriver.views.main.MainPresenter.3
            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onResponse(JSONObject jSONObject) {
                Log.d(MainPresenter.TAG, jSONObject.toString());
            }

            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onError(ANError aNError) {
                Log.e(MainPresenter.TAG, aNError.getErrorBody());
                try {
                    Functions.showLongMsg(MainPresenter.this.context, new JSONObject(aNError.getErrorBody()).getString("message"));
                } catch (JSONException e) {
                    Log.e(MainPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                }
                MainPresenter.this.hideAllNotifications();
                Hawk.deleteAll();
                MainPresenter.this.activity.stopLocationService();
                MainPresenter.this.activity.stopSocketService();
                MainPresenter.this.activity.navigateToActivity(LoginActivity.class, MainPresenter.this.context);
            }
        });
    }

    public void sendLastLocation() {
        this.isDriverWorking = false;
        this.isDriverPowerChanged = true;
        Location location = this.lastLocation;
        if (location != null) {
            sendLocation(location);
            Log.d(TAG, "Sent last location.");
        }
    }

    public void setIsWorking(boolean z) {
        this.isDriverWorking = z;
        this.isDriverPowerChanged = true;
        sendLocation(this.lastLocation);
        Log.d("myTag", "SET WORKING");
        if (z) {
            this.activity.startSocketService();
            if (this.isLocationCallbackSet) {
                this.activity.startLocationService();
            } else {
                this.activity.setupLocationService();
            }
        } else {
            this.activity.stopLocationService();
            this.activity.stopSocketService();
        }
        this.isLocationWorking = z;
    }

    public void setIsFree(boolean z) {
        this.isDriverFree = z;
        this.isDriverStatusChanged = true;
        sendLocation(this.lastLocation);
    }

    public void setWorkingStatus(Boolean bool) {
        this.view.setWorkingStatus(bool);
    }

    public void closeDialogs() {
        this.activity.closeDialogs();
    }

    public void setDrawer(Drawer drawer) {
        this.drawer = drawer;
    }

    public void stopLocationService() {
        this.activity.stopLocationService();
    }

    public void stopSocketService() {
        this.activity.stopSocketService();
    }

    public boolean checkPermissions(String... strArr) {
        for (String str : strArr) {
            if (ActivityCompat.checkSelfPermission(this.context, str) != 0) {
                return false;
            }
        }
        return true;
    }

    public void processTokenExpiration() {
        AndroidNetworking.post("https://road-assistance.bg:9012/api/v1/auth/refreshtoken").addHeaders("x-access-token", this.userToken).build().getAsJSONObject(new JSONObjectRequestListener() { // from class: com.application.radriver.views.main.MainPresenter.4
            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onResponse(JSONObject jSONObject) {
                Log.d(MainPresenter.TAG, jSONObject.toString());
                try {
                    String string = jSONObject.getString("token");
                    JWT jwt = new JWT(string);
                    Calendar calendar = Calendar.getInstance();
                    calendar.setTime((Date) Objects.requireNonNull(jwt.getExpiresAt()));
                    calendar.add(5, -1);
                    Hawk.put(Constants.USER_TOKEN_KEY, string);
                    Hawk.put(Constants.USER_TOKEN_EXPIRE_DATE_KEY, calendar.getTime());
                    MainPresenter.this.userToken = string;
                    MainPresenter.this.userTokenExpireDate = calendar.getTime();
                } catch (JSONException e) {
                    Log.e(MainPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                }
            }

            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onError(ANError aNError) {
                Log.e(MainPresenter.TAG, aNError.getErrorBody());
                try {
                    Functions.showLongMsg(MainPresenter.this.context, new JSONObject(aNError.getErrorBody()).getString("message"));
                } catch (JSONException e) {
                    Log.e(MainPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                }
            }
        });
    }

    public void processPermissionDeniedResponse(PermissionDeniedResponse permissionDeniedResponse) {
        if (permissionDeniedResponse.isPermanentlyDenied()) {
            this.activity.showSettingsDialog();
        } else {
            Functions.showLongMsg(this.context, R.string.location_is_required);
            this.activity.closeApplicationAfterTime(2000);
        }
    }

    public void processSettingsDialog(boolean z) {
        if (z) {
            this.activity.openSettings();
        } else {
            Functions.showLongMsg(this.context, R.string.location_is_required);
            this.activity.closeApplicationAfterTime(2000);
        }
    }

    public void processPermissionRationaleShouldBeShown(PermissionToken permissionToken) {
        permissionToken.continuePermissionRequest();
    }

    public void processRequestGpsPermission() {
        if (checkPermissions("android.permission.ACCESS_FINE_LOCATION")) {
            Log.d(TAG, "User agreed to make required location settings changes.");
            return;
        }
        Log.e(TAG, "User chose not to make required location settings changes.");
        this.activity.showLoader();
        Functions.showLongMsg(this.context, R.string.location_is_required);
        this.activity.closeApplicationAfterTime(2000);
    }

    public void processGpsSetup(PendingIntent pendingIntent) {
        if (pendingIntent == null) {
            this.activity.startLocationService();
            this.isLocationCallbackSet = true;
        } else {
            this.activity.requestGps(pendingIntent);
        }
    }

    public void processRequestGps(int i) {
        if (i == -1) {
            Log.d(TAG, "User agreed to make required location settings changes.");
            this.activity.setupLocationService();
        } else if (i == 0) {
            Log.e(TAG, "User chose not to make required location settings changes.");
            this.activity.showLoader();
            Functions.showLongMsg(this.context, R.string.location_is_required);
            this.activity.closeApplicationAfterTime(2000);
        }
    }

    public void processBackPressed() {
        if (this.isDriverWorking) {
            this.activity.sendApplicationToBackground();
        } else {
            this.activity.closeApplication();
        }
    }

    public void processActivityResumed(boolean z) {
        if (this.isLocationWorking) {
            this.notificationFactory.hide(Constants.NOTIFICATION_LOCATION_ID);
        }
        if (z) {
            processRequestGpsPermission();
        }
    }

    public void processActivityDestroyed() {
        super.hideAllNotifications();
        sendLastLocation();
    }

    public void recreateMainView() {
        this.view.resetUiState();
    }

    public void sendOrderCommand(Intent intent) {
        Bundle extras = intent.getExtras();
        if (extras != null) {
            this.activity.showDialog(extras.getString("JSON"));
            getLastOrderData();
        }
    }

    public void getBroadcastMessage(Intent intent) {
        Bundle extras = intent.getExtras();
        if (extras != null) {
            try {
                JSONObject jSONObject = new JSONObject(extras.getString("JSON"));
                Log.d("myTag", "message reads: " + jSONObject.getString("message"));
                Intent intent2 = new Intent(this.context, (Class<?>) MainActivity.class);
                intent2.setFlags(603979776);
                this.notificationFactory.notifyWithActions(Constants.NOTIFICATION_ORDERS_ID, this.context.getResources().getString(R.string.broadcast_title), jSONObject.getString("message"), false, false, NotificationCompat.CATEGORY_EVENT, Constants.NOTIFICATION_ORDERS_GROUP_ID, Build.VERSION.SDK_INT >= 31 ? PendingIntent.getActivity(this.context, 0, intent2, AccessibilityEventCompat.TYPE_VIEW_TARGETED_BY_SCROLL) : PendingIntent.getActivity(this.context, 0, intent2, 0), null, true);
                AlertDialog alertDialogCreate = new AlertDialog.Builder(this.context).create();
                alertDialogCreate.setTitle(this.context.getResources().getString(R.string.broadcast_title));
                alertDialogCreate.setMessage(jSONObject.getString("message"));
                alertDialogCreate.setButton(-3, "OK", new DialogInterface.OnClickListener() { // from class: com.application.radriver.views.main.MainPresenter$$ExternalSyntheticLambda0
                    @Override // android.content.DialogInterface.OnClickListener
                    public final void onClick(DialogInterface dialogInterface, int i) {
                        this.f$0.m244lambda$getBroadcastMessage$0$comapplicationradriverviewsmainMainPresenter(dialogInterface, i);
                    }
                });
                alertDialogCreate.show();
            } catch (Throwable th) {
                Log.e("myTag", "getBroadcastMessage exception: " + th.toString());
            }
        }
    }

    /* JADX INFO: renamed from: lambda$getBroadcastMessage$0$com-application-radriver-views-main-MainPresenter, reason: not valid java name */
    /* synthetic */ void m244lambda$getBroadcastMessage$0$comapplicationradriverviewsmainMainPresenter(DialogInterface dialogInterface, int i) {
        try {
            this.notificationFactory.hide(Constants.NOTIFICATION_ORDERS_ID);
        } catch (Throwable th) {
            Log.e("myTag", "remove broadcast notification exception: " + th.toString());
        }
        dialogInterface.dismiss();
    }

    public void showLastOrderContainer() {
        this.activity.showLastOrderContainer();
    }

    public void hideLastOrderContainer() {
        this.activity.hideLastOrderContainer();
    }

    public void getLastOrderData() {
        this.activity.getLastOrderData();
    }

    public void showOrderDialog(JSONObject jSONObject) {
        this.activity.showOrderDialog(jSONObject);
    }

    public void addNotificationForCanceledOrder() {
        this.activity.addNotificationForCanceledOrder();
    }

    private double distance(double d, double d2, double d3, double d4) {
        return rad2deg(Math.acos((Math.sin(deg2rad(d)) * Math.sin(deg2rad(d3))) + (Math.cos(deg2rad(d)) * Math.cos(deg2rad(d3)) * Math.cos(deg2rad(d2 - d4))))) * 60.0d * 1.1515d;
    }
}
