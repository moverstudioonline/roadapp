package com.application.radriver.services;

import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import android.os.Looper;
import android.text.TextUtils;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import androidx.core.view.accessibility.AccessibilityEventCompat;
import com.application.radriver.R;
import com.application.radriver.models.Truck;
import com.application.radriver.ui.NotificationFactory;
import com.application.radriver.utils.Constants;
import com.application.radriver.views.main.MainActivity;
import com.orhanobut.hawk.Hawk;
import io.socket.client.IO;
import io.socket.client.Socket;
import io.socket.emitter.Emitter;
import java.net.URISyntaxException;
import java.util.concurrent.TimeUnit;
import okhttp3.OkHttpClient;
import org.json.JSONException;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class SocketService extends Service {
    public static final String TAG = "SocketService";
    public static Socket mSocket;
    private NotificationFactory notificationFactory;

    static /* synthetic */ void lambda$initSocket$2(Object[] objArr) {
    }

    @Override // android.app.Service
    public IBinder onBind(Intent intent) {
        throw new UnsupportedOperationException("Not yet implemented");
    }

    @Override // android.app.Service
    public void onCreate() {
        super.onCreate();
        startForeground(NotificationFactory.getNotificationId(), NotificationFactory.getNotification(this, false));
    }

    @Override // android.app.Service
    public void onDestroy() {
        mSocket.close();
        Log.d("myTag", "Orders socket disconnected!");
    }

    @Override // android.app.Service
    public int onStartCommand(Intent intent, int i, int i2) {
        Log.d("myTag", "START1");
        try {
            new IO.Options().callFactory = new OkHttpClient.Builder().connectTimeout(0L, TimeUnit.MILLISECONDS).readTimeout(0L, TimeUnit.MILLISECONDS).writeTimeout(0L, TimeUnit.MILLISECONDS).build();
            mSocket = IO.socket(Constants.ORDERS_SERVICE_ADDRESS);
            Log.d("myTag", "START2");
            initSocket();
            return 1;
        } catch (URISyntaxException e) {
            throw new RuntimeException(e);
        }
    }

    private void initSocket() {
        mSocket.connect();
        mSocket.on("new order", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda0
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                this.f$0.m228lambda$initSocket$0$comapplicationradriverservicesSocketService(objArr);
            }
        });
        mSocket.on("connect stage2", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda1
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                this.f$0.m229lambda$initSocket$1$comapplicationradriverservicesSocketService(objArr);
            }
        });
        mSocket.on("confirmed truck order", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda2
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                SocketService.lambda$initSocket$2(objArr);
            }
        });
        mSocket.on("processed order", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda3
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                this.f$0.m230lambda$initSocket$3$comapplicationradriverservicesSocketService(objArr);
            }
        });
        mSocket.on("broadcast", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda4
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                this.f$0.m231lambda$initSocket$4$comapplicationradriverservicesSocketService(objArr);
            }
        });
        mSocket.on("server ping", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda5
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                SocketService.lambda$initSocket$5(objArr);
            }
        });
        mSocket.on("cancel order client", new Emitter.Listener() { // from class: com.application.radriver.services.SocketService$$ExternalSyntheticLambda6
            @Override // io.socket.emitter.Emitter.Listener
            public final void call(Object[] objArr) {
                this.f$0.m232lambda$initSocket$6$comapplicationradriverservicesSocketService(objArr);
            }
        });
        Log.d("myTag", "Orders socket connected!");
    }

    /* JADX INFO: renamed from: lambda$initSocket$0$com-application-radriver-services-SocketService, reason: not valid java name */
    /* synthetic */ void m228lambda$initSocket$0$comapplicationradriverservicesSocketService(Object[] objArr) {
        try {
            JSONObject jSONObject = new JSONObject(objArr[0].toString());
            Log.d("myTag", "New order received! JSON: " + jSONObject);
            removeNotificationsForOrders();
            Intent intent = new Intent();
            intent.setAction(Constants.ACTION_START_SOCKET).putExtra("JSON", jSONObject.toString()).putExtra("action", "closeDialogs");
            sendBroadcast(intent);
            Hawk.put(Constants.LAST_ORDER_KEY, jSONObject.toString());
            sendSocket(Constants.ACTION_START_SOCKET, jSONObject);
        } catch (JSONException e) {
            Log.e("myTag", "New order exception: " + e.getMessage());
        }
    }

    /* JADX INFO: renamed from: lambda$initSocket$1$com-application-radriver-services-SocketService, reason: not valid java name */
    /* synthetic */ void m229lambda$initSocket$1$comapplicationradriverservicesSocketService(Object[] objArr) {
        driverJoin();
    }

    /* JADX INFO: renamed from: lambda$initSocket$3$com-application-radriver-services-SocketService, reason: not valid java name */
    /* synthetic */ void m230lambda$initSocket$3$comapplicationradriverservicesSocketService(Object[] objArr) {
        Log.d("myTag", "Order is accepted by someone else!");
        removeNotificationsForOrders();
        Intent intent = new Intent();
        intent.setAction(Constants.ACTION_START_SOCKET).putExtra("action", "closeDialogs");
        sendBroadcast(intent);
    }

    /* JADX INFO: renamed from: lambda$initSocket$4$com-application-radriver-services-SocketService, reason: not valid java name */
    /* synthetic */ void m231lambda$initSocket$4$comapplicationradriverservicesSocketService(Object[] objArr) {
        try {
            JSONObject jSONObject = new JSONObject(objArr[0].toString());
            Log.d("myTag", "Broadcast message received!");
            Intent intent = new Intent();
            intent.setAction(Constants.ACTION_START_SOCKET).putExtra("JSON", jSONObject.toString()).putExtra("action", "getBroadcast");
            sendBroadcast(intent);
        } catch (JSONException e) {
            Log.e("myTag", "broadcast exception: " + e.getMessage());
        }
    }

    static /* synthetic */ void lambda$initSocket$5(Object[] objArr) {
        try {
            mSocket.emit("server pong", objArr);
        } catch (Throwable th) {
            Log.e("myTag", "ping exception: " + th.getMessage());
        }
    }

    /* JADX INFO: renamed from: lambda$initSocket$6$com-application-radriver-services-SocketService, reason: not valid java name */
    /* synthetic */ void m232lambda$initSocket$6$comapplicationradriverservicesSocketService(Object[] objArr) {
        Log.d("myTag", "cancel order client");
        if (Hawk.get(Constants.LAST_ORDER_KEY) != null) {
            try {
                JSONObject jSONObject = new JSONObject(Hawk.get(Constants.LAST_ORDER_KEY).toString());
                jSONObject.put(NotificationCompat.CATEGORY_STATUS, 5);
                Hawk.put(Constants.LAST_ORDER_KEY, jSONObject.toString());
                Log.d("myTag", "Order is cancelled by client!");
                try {
                    removeNotificationsForOrders();
                } catch (Throwable th) {
                    Log.e("myTag", "Order cancellation exception 2: " + th.getMessage());
                }
                if (Looper.myLooper() == null) {
                    Looper.prepare();
                }
                Intent intent = new Intent();
                intent.setAction(Constants.ACTION_START_SOCKET).putExtra("action", "cancelOrder");
                sendBroadcast(intent);
            } catch (Throwable th2) {
                Log.e("myTag", "Order cancellation exception 1: " + th2.getMessage());
            }
        }
    }

    public void addNotificationForNewOrder() {
        PendingIntent activity;
        Intent intent = new Intent(getApplicationContext(), (Class<?>) MainActivity.class);
        intent.setFlags(603979776);
        if (Build.VERSION.SDK_INT >= 31) {
            activity = PendingIntent.getActivity(getApplicationContext(), 0, intent, AccessibilityEventCompat.TYPE_VIEW_TARGETED_BY_SCROLL);
        } else {
            activity = PendingIntent.getActivity(getApplicationContext(), 0, intent, 0);
        }
        this.notificationFactory.notifyWithActions(Constants.NOTIFICATION_ORDERS_ID, getString(R.string.app_name), getString(R.string.new_order_notification), false, false, NotificationCompat.CATEGORY_EVENT, Constants.NOTIFICATION_ORDERS_GROUP_ID, activity, null, true);
    }

    public void removeNotificationsForOrders() {
        try {
            this.notificationFactory.hide(Constants.NOTIFICATION_ORDERS_ID);
        } catch (Throwable th) {
            th.printStackTrace();
        }
    }

    public void acceptOrder(JSONObject jSONObject) {
        try {
            JSONObject jSONObject2 = new JSONObject(Hawk.get(Constants.LAST_ORDER_KEY) != null ? Hawk.get(Constants.LAST_ORDER_KEY).toString() : "{}");
            try {
                jSONObject2.put(NotificationCompat.CATEGORY_STATUS, 2);
                Hawk.put(Constants.LAST_ORDER_KEY, jSONObject2.toString());
                mSocket.emit("confirm order", jSONObject);
                Log.d("myTag", "Order " + jSONObject.getString("id") + " confirmed!");
                Hawk.put(Constants.LAST_ORDER_KEY, jSONObject);
            } catch (Exception e) {
                Log.e("myTag", "acceptOrder exception 2: " + e.getMessage());
            }
        } catch (Exception e2) {
            Log.e("myTag", "acceptOrder exception 1: " + e2.getMessage());
        }
    }

    public void changeOrderStatus(Integer num, Integer num2) {
        try {
            JSONObject jSONObject = new JSONObject(Hawk.get(Constants.LAST_ORDER_KEY).toString());
            try {
                JSONObject jSONObject2 = new JSONObject("{'id': " + num + ", 'status': " + num2 + "}");
                jSONObject.put(NotificationCompat.CATEGORY_STATUS, num2);
                Hawk.put(Constants.LAST_ORDER_KEY, jSONObject.toString());
                mSocket.emit("change order status", jSONObject2);
                Log.d("myTag", "Order " + num + " changed status to " + num2 + "!");
            } catch (Throwable th) {
                Log.e("myTag", "acceptOrder exception 2: " + th.getMessage());
            }
        } catch (Throwable th2) {
            Log.e("myTag", "acceptOrder exception 1: " + th2.getMessage());
        }
    }

    public void sendSocket(String str, JSONObject jSONObject) {
        Intent intent = new Intent();
        intent.setAction(str).putExtra("JSON", jSONObject.toString()).putExtra("action", "newOrder");
        sendBroadcast(intent);
        this.notificationFactory = new NotificationFactory(getApplicationContext());
        addNotificationForNewOrder();
    }

    public void driverJoin() {
        Truck truck = (Truck) Hawk.get(Constants.TRUCK_KEY);
        try {
            JSONObject jSONObject = new JSONObject();
            jSONObject.put("id", Integer.toString(truck.getId()));
            jSONObject.put(NotificationCompat.CATEGORY_STATUS, "1");
            jSONObject.put("device_name", getDeviceName());
            mSocket.emit("truck join", jSONObject);
        } catch (Throwable unused) {
            Log.d("myTag", "truck join exception");
        }
    }

    public static String getDeviceName() {
        String str = Build.MANUFACTURER;
        String str2 = Build.MODEL;
        if (str2.startsWith(str)) {
            return capitalize(str2);
        }
        return capitalize(str) + " " + str2;
    }

    private static String capitalize(String str) {
        if (TextUtils.isEmpty(str)) {
            return str;
        }
        char[] charArray = str.toCharArray();
        StringBuilder sb = new StringBuilder();
        boolean z = true;
        for (char c : charArray) {
            if (z && Character.isLetter(c)) {
                sb.append(Character.toUpperCase(c));
                z = false;
            } else {
                if (Character.isWhitespace(c)) {
                    z = true;
                }
                sb.append(c);
            }
        }
        return sb.toString();
    }
}
