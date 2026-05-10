package com.application.radriver.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import com.application.radriver.utils.Constants;
import com.application.radriver.views.main.MainPresenter;

/* JADX INFO: loaded from: classes.dex */
public class TurnOffAppReceiver extends BroadcastReceiver {
    private MainPresenter presenter;

    public TurnOffAppReceiver(MainPresenter mainPresenter) {
        this.presenter = mainPresenter;
    }

    @Override // android.content.BroadcastReceiver
    public void onReceive(Context context, Intent intent) {
        if (intent.getAction() == null || !intent.getAction().equals(Constants.ACTION_CLOSE_APP)) {
            return;
        }
        this.presenter.sendLastLocation();
        this.presenter.stopLocationService();
        this.presenter.stopSocketService();
        this.presenter.recreateMainView();
    }
}
