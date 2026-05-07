package com.application.radriver.views.login;

import android.app.AlertDialog;
import android.util.Log;
import com.androidnetworking.AndroidNetworking;
import com.androidnetworking.common.Priority;
import com.androidnetworking.error.ANError;
import com.androidnetworking.interfaces.JSONObjectRequestListener;
import com.application.radriver.R;
import com.application.radriver.utils.BatteryOptimization;
import com.application.radriver.utils.Constants;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.base.BasePresenter;
import com.auth0.android.jwt.JWT;
import com.orhanobut.hawk.Hawk;
import java.util.Calendar;
import java.util.Date;
import java.util.Objects;
import org.json.JSONException;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class LoginPresenter extends BasePresenter {
    private static final String TAG = "LoginPresenter";
    private LoginActivity activity;
    private LoginView view;

    public LoginPresenter(LoginActivity loginActivity, LoginView loginView) {
        super(loginActivity);
        this.view = loginView;
        this.activity = loginActivity;
        loginView.setPresenter(this);
    }

    public LoginView getView() {
        return this.view;
    }

    public void start() {
        if (Hawk.get(Constants.BATTERY_OPTIMIZATION_DIALOG) == null) {
            Hawk.put(Constants.BATTERY_OPTIMIZATION_DIALOG, true);
            AlertDialog batteryOptimizationDialog = BatteryOptimization.getBatteryOptimizationDialog(this.context, new BatteryOptimization.OnBatteryOptimizationAccepted() { // from class: com.application.radriver.views.login.LoginPresenter.1
                @Override // com.application.radriver.utils.BatteryOptimization.OnBatteryOptimizationAccepted
                public void onBatteryOptimizationAccepted() {
                    Log.d("myTag", "accepted");
                }
            }, new BatteryOptimization.OnBatteryOptimizationCanceled() { // from class: com.application.radriver.views.login.LoginPresenter.2
                @Override // com.application.radriver.utils.BatteryOptimization.OnBatteryOptimizationCanceled
                public void onBatteryOptimizationCanceled() {
                    Log.d("myTag", "cancelled");
                }
            });
            if (batteryOptimizationDialog != null) {
                batteryOptimizationDialog.show();
            }
        }
    }

    public void processBackPressed() {
        getActivity().closeApplication();
    }

    public void loginUser(String str, String str2) {
        if (str.equals("")) {
            Functions.showLongMsg(this.context, R.string.enter_valid_reg_number);
        } else if (str2.equals("")) {
            Functions.showLongMsg(this.context, R.string.enter_valid_password);
        } else {
            showLoader(Constants.VIEW_ID);
            AndroidNetworking.post("https://road-assistance.bg:9012/api/v1/auth/login").addBodyParameter("reg_number", str).addBodyParameter("password", str2).setPriority(Priority.MEDIUM).build().getAsJSONObject(new JSONObjectRequestListener() { // from class: com.application.radriver.views.login.LoginPresenter.3
                @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
                public void onResponse(JSONObject jSONObject) {
                    Log.d(LoginPresenter.TAG, jSONObject.toString());
                    try {
                        String string = jSONObject.getString("token");
                        JWT jwt = new JWT(string);
                        Calendar calendar = Calendar.getInstance();
                        calendar.setTime((Date) Objects.requireNonNull(jwt.getExpiresAt()));
                        calendar.add(5, -1);
                        Hawk.put(Constants.USER_TOKEN_KEY, string);
                        Hawk.put(Constants.USER_TOKEN_EXPIRE_DATE_KEY, calendar.getTime());
                        LoginPresenter.this.getView().navigateToMainActivity();
                    } catch (JSONException e) {
                        Log.e(LoginPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                    }
                }

                @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
                public void onError(ANError aNError) {
                    Log.e(LoginPresenter.TAG, aNError.getErrorBody());
                    try {
                        Functions.showLongMsg(LoginPresenter.this.context, new JSONObject(aNError.getErrorBody()).getString("message"));
                    } catch (JSONException e) {
                        Log.e(LoginPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                    }
                    LoginPresenter.this.hideLoader(Constants.VIEW_ID);
                }
            });
        }
    }

    public void signUpUser() {
        this.activity.navigateToWebPage("https://road-assistance.bg/page/drivers");
    }

    public void processForgotPassword() {
        Functions.showLongMsg(this.context, R.string.forgot_password_msg);
    }

    public void processChangeLocale() {
        Functions.showLongMsg(this.context, R.string.change_locale_msg);
    }
}
