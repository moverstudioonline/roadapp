package com.application.radriver.views.base;

import android.app.AlertDialog;
import android.content.Context;
import android.util.Log;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import com.androidnetworking.AndroidNetworking;
import com.androidnetworking.common.Priority;
import com.androidnetworking.error.ANError;
import com.androidnetworking.interfaces.JSONObjectRequestListener;
import com.application.radriver.R;
import com.application.radriver.ui.NotificationFactory;
import com.application.radriver.utils.BatteryOptimization;
import com.application.radriver.utils.Constants;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.change_password.ChangePasswordActivity;
import com.application.radriver.views.login.LoginActivity;
import com.orhanobut.hawk.Hawk;
import java.util.Objects;
import okhttp3.OkHttpClient;
import org.json.JSONException;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class BasePresenter {
    private static final String TAG = "BasePresenter";
    protected BaseActivity activity;
    protected Context context;
    protected String displayLanguage;
    protected NotificationFactory notificationFactory;
    private int startedBy;

    public void hideAllNotifications() {
    }

    public BasePresenter(BaseActivity baseActivity) {
        this.activity = baseActivity;
        this.context = baseActivity;
        if (!Hawk.isBuilt()) {
            Hawk.init(this.context).build();
        }
        AndroidNetworking.initialize(this.activity.getApplicationContext(), new OkHttpClient().newBuilder().build());
        this.notificationFactory = new NotificationFactory(this.activity.getApplicationContext());
    }

    public BaseActivity getActivity() {
        return this.activity;
    }

    public void processUpdateResponse(int i) {
        if (i == -1) {
            Log.d(TAG, "User updated the app.");
            return;
        }
        Log.e(TAG, "User didn't update the app.");
        Functions.showLongMsg(this.activity.getApplicationContext(), this.activity.getApplicationContext().getString(R.string.updates_are_required));
        this.activity.showLoader();
        this.activity.closeApplicationAfterTime(2000);
    }

    public void showLoader(int i) {
        this.startedBy = i;
        this.activity.showLoader();
    }

    public void hideLoader(int i) {
        if (i == this.startedBy) {
            this.activity.hideLoader();
        }
    }

    public void processDrawerItemClicked(int i) {
        AlertDialog batteryOptimizationDialog;
        if (i == 126) {
            showLoader(Constants.ACTIVITY_ID);
            logoutUser();
            return;
        }
        if (i == 453) {
            this.activity.navigateToActivity(ChangePasswordActivity.class, this.context);
            return;
        }
        if (i == 985) {
            this.activity.navigateToWebPage("https://xn--80aatn9aza6a.xn--90ae");
            return;
        }
        if (i == 154) {
            this.activity.navigateToWebPage("https://xn--80aatn9aza6a.xn--90ae/page/driver-faq");
        } else if (i == 155 && (batteryOptimizationDialog = BatteryOptimization.getBatteryOptimizationDialog(this.context, new BatteryOptimization.OnBatteryOptimizationAccepted() { // from class: com.application.radriver.views.base.BasePresenter.1
            @Override // com.application.radriver.utils.BatteryOptimization.OnBatteryOptimizationAccepted
            public void onBatteryOptimizationAccepted() {
                Log.d("myTag", "accepted");
            }
        }, new BatteryOptimization.OnBatteryOptimizationCanceled() { // from class: com.application.radriver.views.base.BasePresenter.2
            @Override // com.application.radriver.utils.BatteryOptimization.OnBatteryOptimizationCanceled
            public void onBatteryOptimizationCanceled() {
                Log.d("myTag", "cancelled");
            }
        })) != null) {
            batteryOptimizationDialog.show();
        }
    }

    public void logoutUser() {
        AndroidNetworking.get("https://road-assistance.bg:9012/api/v1/auth/logout").addHeaders("x-access-token", (String) Hawk.get(Constants.USER_TOKEN_KEY)).setPriority(Priority.MEDIUM).build().getAsJSONObject(new JSONObjectRequestListener() { // from class: com.application.radriver.views.base.BasePresenter.3
            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onResponse(JSONObject jSONObject) {
                Log.d(BasePresenter.TAG, jSONObject.toString());
                if (Hawk.get(Constants.BATTERY_OPTIMIZATION_DIALOG) != null) {
                    Hawk.deleteAll();
                    Hawk.put(Constants.BATTERY_OPTIMIZATION_DIALOG, true);
                } else {
                    Hawk.deleteAll();
                }
                BasePresenter.this.activity.stopLocationService();
                BasePresenter.this.activity.navigateToActivity(LoginActivity.class, BasePresenter.this.context);
                BasePresenter.this.hideLoader(Constants.ACTIVITY_ID);
            }

            @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
            public void onError(ANError aNError) {
                Log.e(BasePresenter.TAG, aNError.getErrorBody());
                try {
                    Functions.showLongMsg(BasePresenter.this.activity.getApplicationContext(), new JSONObject(aNError.getErrorBody()).getString("message"));
                } catch (JSONException e) {
                    Log.e(BasePresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                }
                Hawk.deleteAll();
                BasePresenter.this.activity.stopLocationService();
                BasePresenter.this.activity.navigateToActivity(LoginActivity.class, BasePresenter.this.context);
                BasePresenter.this.hideLoader(Constants.ACTIVITY_ID);
            }
        });
    }

    public void hideKeyboard() {
        InputMethodManager inputMethodManager = (InputMethodManager) this.activity.getSystemService("input_method");
        if (inputMethodManager == null || !inputMethodManager.isAcceptingText()) {
            return;
        }
        inputMethodManager.hideSoftInputFromWindow(((View) Objects.requireNonNull(this.activity.getCurrentFocus())).getWindowToken(), 0);
    }
}
