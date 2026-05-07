package com.application.radriver.views.change_password;

import android.os.Bundle;
import android.view.KeyEvent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import androidx.fragment.app.Fragment;
import com.application.radriver.R;
import com.application.radriver.utils.Constants;

/* JADX INFO: loaded from: classes.dex */
public class ChangePasswordView extends Fragment implements View.OnClickListener, TextView.OnEditorActionListener {
    private static final String TAG = "ChangePasswordView";
    private Button btnChangePassword;
    private EditText etOldPassword;
    private EditText etPassword;
    private EditText etPassword2;
    private ChangePasswordPresenter presenter;

    @Override // androidx.fragment.app.Fragment
    public View onCreateView(LayoutInflater layoutInflater, ViewGroup viewGroup, Bundle bundle) {
        try {
            this.presenter.showLoader(Constants.VIEW_ID);
        } catch (Exception unused) {
        }
        return layoutInflater.inflate(R.layout.fragment_change_password_view, viewGroup, false);
    }

    @Override // androidx.fragment.app.Fragment
    public void onViewCreated(View view, Bundle bundle) {
        super.onViewCreated(view, bundle);
        view.setOnClickListener(this);
        this.etOldPassword = (EditText) view.findViewById(R.id.old_password_et);
        this.etPassword = (EditText) view.findViewById(R.id.password_et);
        this.etPassword2 = (EditText) view.findViewById(R.id.password2_et);
        Button button = (Button) view.findViewById(R.id.change_password_btn);
        this.btnChangePassword = button;
        button.setOnClickListener(this);
        this.etPassword2.setOnEditorActionListener(this);
        if (bundle == null) {
            this.presenter.start();
        }
    }

    @Override // androidx.fragment.app.Fragment
    public void onStart() {
        super.onStart();
        this.presenter.hideLoader(Constants.VIEW_ID);
    }

    public void setPresenter(ChangePasswordPresenter changePasswordPresenter) {
        this.presenter = changePasswordPresenter;
    }

    @Override // android.view.View.OnClickListener
    public void onClick(View view) {
        if (view.getId() == R.id.change_password_btn) {
            this.presenter.changePassword(this.etOldPassword.getText().toString(), this.etPassword.getText().toString(), this.etPassword2.getText().toString());
            return;
        }
        this.presenter.hideKeyboard();
    }

    @Override // android.widget.TextView.OnEditorActionListener
    public boolean onEditorAction(TextView textView, int i, KeyEvent keyEvent) {
        if (i != 6) {
            return false;
        }
        this.btnChangePassword.performClick();
        return false;
    }
}
