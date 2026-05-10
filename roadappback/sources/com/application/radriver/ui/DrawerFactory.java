package com.application.radriver.ui;

import android.view.View;
import androidx.appcompat.widget.Toolbar;
import com.application.radriver.R;
import com.application.radriver.models.Truck;
import com.application.radriver.utils.Constants;
import com.application.radriver.views.main.MainActivity;
import com.application.radriver.views.main.MainPresenter;
import com.mikepenz.materialdrawer.AccountHeaderBuilder;
import com.mikepenz.materialdrawer.Drawer;
import com.mikepenz.materialdrawer.DrawerBuilder;
import com.mikepenz.materialdrawer.model.DividerDrawerItem;
import com.mikepenz.materialdrawer.model.PrimaryDrawerItem;
import com.mikepenz.materialdrawer.model.ProfileDrawerItem;
import com.mikepenz.materialdrawer.model.interfaces.IDrawerItem;
import com.orhanobut.hawk.Hawk;

/* JADX INFO: loaded from: classes.dex */
public class DrawerFactory {
    private static final String TAG = "DrawerFactory";

    /* JADX WARN: Multi-variable type inference failed */
    public static Drawer getDrawer(MainActivity mainActivity, final MainPresenter mainPresenter, Toolbar toolbar) {
        Truck truck = (Truck) Hawk.get(Constants.TRUCK_KEY);
        ProfileDrawerItem profileDrawerItemWithEmail = new ProfileDrawerItem().withName((CharSequence) truck.getRegNumber()).withEmail(truck.getCompanyName());
        if (truck.getLogoBitmap() == null) {
            profileDrawerItemWithEmail.withIcon(R.drawable.default_profile);
        } else {
            profileDrawerItemWithEmail.withIcon(truck.getLogoBitmap());
        }
        Drawer drawerBuild = new DrawerBuilder().withAccountHeader(new AccountHeaderBuilder().withActivity(mainActivity).addProfiles(profileDrawerItemWithEmail).withHeaderBackground(R.color.colorPrimary).withSelectionListEnabled(false).withCloseDrawerOnProfileListClick(true).withCompactStyle(true).build()).withActivity(mainActivity).withToolbar(toolbar).withOnDrawerItemClickListener(new Drawer.OnDrawerItemClickListener() { // from class: com.application.radriver.ui.DrawerFactory$$ExternalSyntheticLambda0
            @Override // com.mikepenz.materialdrawer.Drawer.OnDrawerItemClickListener
            public final boolean onItemClick(View view, int i, IDrawerItem iDrawerItem) {
                return DrawerFactory.lambda$getDrawer$0(mainPresenter, view, i, iDrawerItem);
            }
        }).build();
        drawerBuild.addItem((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) new PrimaryDrawerItem().withIdentifier(453L)).withName(R.string.change_password)).withIcon(R.drawable.ic_password)).withSelectable(false));
        drawerBuild.addItem(new DividerDrawerItem());
        drawerBuild.addItem((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) new PrimaryDrawerItem().withIdentifier(985L)).withName(R.string.to_website)).withIcon(R.drawable.ic_website)).withSelectable(false));
        drawerBuild.addItem(new DividerDrawerItem());
        drawerBuild.addItem((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) new PrimaryDrawerItem().withIdentifier(154L)).withName(R.string.faq)).withIcon(R.drawable.ic_faq)).withSelectable(false));
        drawerBuild.addItem(new DividerDrawerItem());
        drawerBuild.addItem((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) new PrimaryDrawerItem().withIdentifier(155L)).withName(R.string.menu_battery_optimization)).withIcon(R.drawable.ic_action_battery_charging_full)).withSelectable(false));
        drawerBuild.addItem(new DividerDrawerItem());
        drawerBuild.addItem((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) new PrimaryDrawerItem().withIdentifier(126L)).withName(R.string.logout)).withIcon(R.drawable.ic_logout)).withSelectable(false));
        drawerBuild.addItem(new DividerDrawerItem());
        return drawerBuild;
    }

    static /* synthetic */ boolean lambda$getDrawer$0(MainPresenter mainPresenter, View view, int i, IDrawerItem iDrawerItem) {
        mainPresenter.processDrawerItemClicked((int) iDrawerItem.getIdentifier());
        return false;
    }
}
