package com.application.radriver.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.location.Location;
import com.application.radriver.utils.Constants;
import com.application.radriver.views.main.MainPresenter;

/* JADX INFO: loaded from: classes.dex */
public class LocationReceiver extends BroadcastReceiver {
    private MainPresenter presenter;

    public LocationReceiver(MainPresenter mainPresenter) {
        this.presenter = mainPresenter;
    }

    @Override // android.content.BroadcastReceiver
    public void onReceive(Context context, Intent intent) {
        if (intent.getAction() != null) {
            if (intent.getAction().equals(Constants.ACTION_SEND_LOCATION)) {
                this.presenter.sendLocation((Location) intent.getParcelableExtra(Constants.LOCATION_KEY));
            } else if (intent.getAction().equals(Constants.ACTION_SEND_LAST_LOCATION)) {
                this.presenter.sendLastLocation();
            }
        }
    }
}
