package com.application.radriver.views.login;

import android.content.Intent;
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
import com.application.radriver.views.main.MainActivity;

/* JADX INFO: loaded from: classes.dex */
public class LoginView extends Fragment implements TextView.OnEditorActionListener, View.OnClickListener {
    private Button btnLogin;
    private EditText etPassword;
    private EditText etRegNumber;
    private LoginPresenter presenter;
    private TextView tvChangeLocale;
    private TextView tvForgotPassword;
    private TextView tvSignUp;

    @Override // androidx.fragment.app.Fragment
    public View onCreateView(LayoutInflater layoutInflater, ViewGroup viewGroup, Bundle bundle) {
        try {
            this.presenter.showLoader(Constants.VIEW_ID);
        } catch (Exception unused) {
        }
        return layoutInflater.inflate(R.layout.fragment_login_view, viewGroup, false);
    }

    @Override // androidx.fragment.app.Fragment
    public void onViewCreated(View view, Bundle bundle) {
        super.onViewCreated(view, bundle);
        view.setOnClickListener(this);
        this.etRegNumber = (EditText) view.findViewById(R.id.reg_number_et);
        this.etPassword = (EditText) view.findViewById(R.id.password_et);
        this.btnLogin = (Button) view.findViewById(R.id.login_btn);
        this.tvSignUp = (TextView) view.findViewById(R.id.sign_up_btn);
        this.tvForgotPassword = (TextView) view.findViewById(R.id.forgot_password_btn);
        this.tvChangeLocale = (TextView) view.findViewById(R.id.change_locale_btn);
        this.btnLogin.setOnClickListener(this);
        this.tvSignUp.setOnClickListener(this);
        this.tvForgotPassword.setOnClickListener(this);
        this.tvChangeLocale.setOnClickListener(this);
        this.etPassword.setOnEditorActionListener(this);
        this.presenter.start();
    }

    @Override // androidx.fragment.app.Fragment
    public void onStart() {
        super.onStart();
        this.presenter.hideLoader(Constants.VIEW_ID);
    }

    public void setPresenter(LoginPresenter loginPresenter) {
        this.presenter = loginPresenter;
    }

    public void navigateToMainActivity() {
        Intent intent = new Intent(getContext(), (Class<?>) MainActivity.class);
        intent.setFlags(268468224);
        startActivity(intent);
    }

    @Override // android.view.View.OnClickListener
    public void onClick(View view) {
        switch (view.getId()) {
            case R.id.change_locale_btn /* 2131361931 */:
                this.presenter.processChangeLocale();
                break;
            case R.id.forgot_password_btn /* 2131362040 */:
                this.presenter.processForgotPassword();
                break;
            case R.id.login_btn /* 2131362096 */:
                this.presenter.loginUser(this.etRegNumber.getText().toString().trim(), this.etPassword.getText().toString());
                break;
            case R.id.sign_up_btn /* 2131362326 */:
                this.presenter.signUpUser();
                break;
            default:
                this.presenter.hideKeyboard();
                break;
        }
    }

    @Override // android.widget.TextView.OnEditorActionListener
    public boolean onEditorAction(TextView textView, int i, KeyEvent keyEvent) {
        if (i != 6) {
            return false;
        }
        this.btnLogin.performClick();
        return false;
    }
}
