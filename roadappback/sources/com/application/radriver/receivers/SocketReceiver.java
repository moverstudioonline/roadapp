package com.application.radriver.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import com.application.radriver.utils.Constants;
import com.application.radriver.views.main.MainPresenter;
import com.orhanobut.hawk.Hawk;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class SocketReceiver extends BroadcastReceiver {
    private MainPresenter presenter;

    public SocketReceiver(MainPresenter mainPresenter) {
        this.presenter = mainPresenter;
    }

    @Override // android.content.BroadcastReceiver
    public void onReceive(Context context, Intent intent) {
        if (intent.hasExtra("action")) {
            String stringExtra = intent.getStringExtra("action");
            Log.d("myTag", "action: " + stringExtra);
            if (stringExtra.equals("cancelOrder")) {
                cancelOrder();
                addNotificationForCanceledOrder();
                return;
            }
            if (stringExtra.equals("closeDialogs")) {
                closeDialogs();
                return;
            }
            if (stringExtra.equals("newOrder")) {
                this.presenter.sendOrderCommand(intent);
                return;
            }
            if (stringExtra.equals("changeStatusFree")) {
                this.presenter.setWorkingStatus(true);
            } else if (stringExtra.equals("changeStatusBusy")) {
                this.presenter.setWorkingStatus(false);
            } else if (stringExtra.equals("getBroadcast")) {
                this.presenter.getBroadcastMessage(intent);
            }
        }
    }

    public void addNotificationForCanceledOrder() {
        this.presenter.addNotificationForCanceledOrder();
    }

    public void cancelOrder() {
        this.presenter.setIsFree(true);
        this.presenter.setWorkingStatus(true);
        this.presenter.closeDialogs();
        try {
            JSONObject jSONObject = new JSONObject(Hawk.get(Constants.LAST_ORDER_KEY).toString());
            jSONObject.put(NotificationCompat.CATEGORY_STATUS, 5);
            Hawk.put(Constants.LAST_ORDER_KEY, jSONObject.toString());
            this.presenter.getLastOrderData();
            Log.d("myTag", "refresh container");
        } catch (Throwable unused) {
        }
    }

    public void closeDialogs() {
        this.presenter.closeDialogs();
    }
}
