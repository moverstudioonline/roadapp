package com.application.radriver.views.change_password;

import android.util.Log;
import com.androidnetworking.AndroidNetworking;
import com.androidnetworking.common.Priority;
import com.androidnetworking.error.ANError;
import com.androidnetworking.interfaces.JSONObjectRequestListener;
import com.application.radriver.R;
import com.application.radriver.utils.Constants;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.base.BasePresenter;
import com.orhanobut.hawk.Hawk;
import java.util.Objects;
import java.util.regex.Pattern;
import org.json.JSONException;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class ChangePasswordPresenter extends BasePresenter {
    private static final String TAG = "ChangePasswordPresenter";
    private ChangePasswordActivity activity;
    private String userToken;
    private ChangePasswordView view;

    public ChangePasswordPresenter(ChangePasswordActivity changePasswordActivity, ChangePasswordView changePasswordView) {
        super(changePasswordActivity);
        this.activity = changePasswordActivity;
        this.view = changePasswordView;
        changePasswordView.setPresenter(this);
    }

    public ChangePasswordView getView() {
        return this.view;
    }

    public void start() {
        this.userToken = (String) Hawk.get(Constants.USER_TOKEN_KEY);
    }

    public void changePassword(String str, String str2, String str3) {
        if (str.equals("") || str2.equals("")) {
            Functions.showLongMsg(this.context, R.string.enter_valid_password);
            return;
        }
        if (!validatePassword(str2)) {
            Functions.showLongMsg(this.context, R.string.password_requirements);
        } else if (!str2.equals(str3)) {
            Functions.showLongMsg(this.context, R.string.enter_equal_passwords);
        } else {
            showLoader(Constants.VIEW_ID);
            AndroidNetworking.put("https://road-assistance.bg:9012/api/v1/auth/change_password").addHeaders("x-access-token", this.userToken).addBodyParameter("oldPassword", str).addBodyParameter("password", str2).setPriority(Priority.MEDIUM).build().getAsJSONObject(new JSONObjectRequestListener() { // from class: com.application.radriver.views.change_password.ChangePasswordPresenter.1
                @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
                public void onResponse(JSONObject jSONObject) {
                    Log.d(ChangePasswordPresenter.TAG, jSONObject.toString());
                    Functions.showLongMsg(ChangePasswordPresenter.this.context, R.string.successfully_changed_password);
                    ChangePasswordPresenter.this.activity.navigateToParentActivity(ChangePasswordPresenter.this.activity);
                }

                @Override // com.androidnetworking.interfaces.JSONObjectRequestListener
                public void onError(ANError aNError) {
                    Log.e(ChangePasswordPresenter.TAG, aNError.getErrorBody());
                    try {
                        Functions.showLongMsg(ChangePasswordPresenter.this.context, new JSONObject(aNError.getErrorBody()).getString("message"));
                    } catch (JSONException e) {
                        Log.e(ChangePasswordPresenter.TAG, (String) Objects.requireNonNull(e.getMessage()));
                    }
                    ChangePasswordPresenter.this.hideLoader(Constants.VIEW_ID);
                }
            });
        }
    }

    public boolean validatePassword(String str) {
        if (str.length() < 6) {
            return false;
        }
        return Pattern.compile("[0-9]").matcher(str).find() || Pattern.compile("[!@#$%&*()_+=|<>?{}\\[\\]~-]").matcher(str).find();
    }
}
