package com.application.radriver.views.base;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.NavUtils;
import androidx.core.app.TaskStackBuilder;
import com.application.radriver.R;
import com.application.radriver.services.LocationService;
import com.application.radriver.services.SocketService;
import com.application.radriver.ui.LoadingViewFactory;
import com.application.radriver.ui.MissingNetworkViewFactory;
import com.application.radriver.utils.Constants;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.main.MainActivity;
import java.io.Serializable;
import java.util.Map;

/* JADX INFO: loaded from: classes.dex */
public class BaseActivity extends AppCompatActivity {
    private static final String NOT_WORKING = "NOT_WORKING";
    private static final String TAG = "BaseActivity";
    private static final String WORKING = "WORKING";
    private LoadingViewFactory loadingViewFactory;
    private BasePresenter presenter;

    @Override // androidx.fragment.app.FragmentActivity, androidx.activity.ComponentActivity, androidx.core.app.ComponentActivity, android.app.Activity
    protected void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        this.loadingViewFactory = new LoadingViewFactory();
        this.presenter = new BasePresenter(this);
        Intent intent = getIntent();
        if (intent.getAction() != null) {
            Intent intent2 = new Intent();
            if (intent.getAction().equals(NOT_WORKING)) {
                intent2.setAction(Constants.ACTION_START_SOCKET).putExtra("action", "changeStatusBusy");
                sendBroadcast(intent2);
                navigateToActivity(MainActivity.class, this);
            } else if (intent.getAction().equals(WORKING)) {
                intent2.setAction(Constants.ACTION_START_SOCKET).putExtra("action", "changeStatusFree");
                sendBroadcast(intent2);
                navigateToActivity(MainActivity.class, this);
            }
        }
    }

    @Override // androidx.fragment.app.FragmentActivity, androidx.activity.ComponentActivity, android.app.Activity
    protected void onActivityResult(int i, int i2, Intent intent) {
        super.onActivityResult(i, i2, intent);
        if (i == 889) {
            this.presenter.processUpdateResponse(i2);
        }
    }

    public void showMissingNetworkView() {
        getSupportFragmentManager().beginTransaction().replace(R.id.missing_network_frame, new MissingNetworkViewFactory()).commit();
        findViewById(R.id.missing_network_frame).setVisibility(0);
    }

    public void showLoader() {
        getSupportFragmentManager().beginTransaction().replace(R.id.loader_frame, this.loadingViewFactory).commit();
        findViewById(R.id.loader_frame).setVisibility(0);
    }

    public void hideLoader() {
        getSupportFragmentManager().beginTransaction().remove(this.loadingViewFactory).commit();
        findViewById(R.id.loader_frame).setVisibility(8);
    }

    public void startLocationService() {
        Intent intent = new Intent(this, (Class<?>) LocationService.class);
        intent.putExtra(String.valueOf(R.string.app_name), getString(R.string.app_name));
        intent.putExtra(String.valueOf(R.string.working_service), getString(R.string.working_service));
        intent.putExtra(String.valueOf(R.string.gps_is_turned_off), getString(R.string.gps_is_turned_off));
        intent.putExtra(String.valueOf(R.string.close), getString(R.string.close));
        startService(intent);
    }

    public void startSocketService() {
        startService(new Intent(this, (Class<?>) SocketService.class));
    }

    public void stopLocationService() {
        stopService(new Intent(this, (Class<?>) LocationService.class));
    }

    public void stopSocketService() {
        stopService(new Intent(this, (Class<?>) SocketService.class));
    }

    public void navigateToWebPage(String str) {
        Intent intent = new Intent("android.intent.action.VIEW");
        intent.setData(Uri.parse(str));
        startActivity(intent);
    }

    public void navigateToActivity(Class<?> cls, Context context, Map<String, Serializable> map) {
        Intent intent = new Intent(context, cls);
        if (map != null) {
            for (Map.Entry<String, Serializable> entry : map.entrySet()) {
                intent.putExtra(entry.getKey(), entry.getValue());
            }
        }
        startActivity(intent);
    }

    public void navigateToActivity(Class<?> cls, Context context) {
        navigateToActivity(cls, context, null);
    }

    public void navigateToParentActivity(Activity activity) {
        Intent parentActivityIntent = NavUtils.getParentActivityIntent(activity);
        if (parentActivityIntent != null) {
            if (NavUtils.shouldUpRecreateTask(activity, parentActivityIntent)) {
                Log.d(TAG, "Recreate back stack.");
                TaskStackBuilder.create(activity).addNextIntentWithParentStack(parentActivityIntent).startActivities();
            } else {
                NavUtils.navigateUpTo(activity, parentActivityIntent);
            }
        }
    }

    public void closeApplication() {
        finishAffinity();
    }

    public void closeApplicationAfterTime(int i) {
        this.presenter.showLoader(Constants.ACTIVITY_ID);
        Functions.setTimeout(new Runnable() { // from class: com.application.radriver.views.base.BaseActivity$$ExternalSyntheticLambda0
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.finishAffinity();
            }
        }, i);
    }

    public void sendApplicationToBackground() {
        moveTaskToBack(true);
    }

    public void restartApplication(Class<?> cls) {
        Intent intent = new Intent(this, cls);
        intent.addFlags(335544320);
        intent.putExtra(Constants.RESTARTED_APPLICATION_KEY, true);
        finishAffinity();
        startActivity(intent);
        stopLocationService();
        Runtime.getRuntime().exit(0);
    }
}
