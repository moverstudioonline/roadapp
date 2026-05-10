package com.application.radriver.views.login;

import android.os.Bundle;
import com.application.radriver.R;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.base.BaseActivity;

/* JADX INFO: loaded from: classes.dex */
public class LoginActivity extends BaseActivity {
    private static final String TAG = "LoginActivity";
    private LoginPresenter presenter;
    private LoginView view;

    @Override // com.application.radriver.views.base.BaseActivity, androidx.fragment.app.FragmentActivity, androidx.activity.ComponentActivity, androidx.core.app.ComponentActivity, android.app.Activity
    protected void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        setContentView(R.layout.activity_login);
        if (!Functions.isNetworkAvailable(this)) {
            super.showMissingNetworkView();
            return;
        }
        this.view = new LoginView();
        this.presenter = new LoginPresenter(this, this.view);
        getSupportFragmentManager().beginTransaction().replace(R.id.container_frame, this.presenter.getView()).commit();
    }

    @Override // androidx.activity.ComponentActivity, android.app.Activity
    public void onBackPressed() {
        super.onBackPressed();
        this.presenter.processBackPressed();
    }
}
