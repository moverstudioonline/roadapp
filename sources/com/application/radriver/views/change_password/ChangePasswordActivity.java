package com.application.radriver.views.change_password;

import android.os.Bundle;
import com.application.radriver.R;
import com.application.radriver.views.base.BaseActivity;

/* JADX INFO: loaded from: classes.dex */
public class ChangePasswordActivity extends BaseActivity {
    private static final String TAG = "ChangePasswordActivity";
    private ChangePasswordPresenter presenter;
    private ChangePasswordView view;

    @Override // com.application.radriver.views.base.BaseActivity, androidx.fragment.app.FragmentActivity, androidx.activity.ComponentActivity, androidx.core.app.ComponentActivity, android.app.Activity
    protected void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        setContentView(R.layout.activity_change_password);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setTitle(getString(R.string.change_password));
        }
        this.view = new ChangePasswordView();
        this.presenter = new ChangePasswordPresenter(this, this.view);
        getSupportFragmentManager().beginTransaction().replace(R.id.container_frame, this.presenter.getView()).commit();
    }
}
