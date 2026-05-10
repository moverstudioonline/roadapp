package com.mikepenz.materialdrawer;

import android.app.Activity;
import android.content.SharedPreferences;
import android.content.res.Resources;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.os.Handler;
import android.preference.PreferenceManager;
import android.view.LayoutInflater;
import android.view.Menu;
import android.view.MenuItem;
import android.view.SubMenu;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import androidx.appcompat.app.ActionBarDrawerToggle;
import androidx.appcompat.view.SupportMenuInflater;
import androidx.appcompat.view.menu.MenuBuilder;
import androidx.appcompat.widget.Toolbar;
import androidx.core.content.ContextCompat;
import androidx.core.view.GravityCompat;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.recyclerview.widget.DefaultItemAnimator;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.mikepenz.fastadapter.FastAdapter;
import com.mikepenz.fastadapter.IAdapter;
import com.mikepenz.fastadapter.IAdapterExtension;
import com.mikepenz.fastadapter.IIdentifyable;
import com.mikepenz.fastadapter.IItemAdapter;
import com.mikepenz.fastadapter.adapters.ItemAdapter;
import com.mikepenz.fastadapter.adapters.ModelAdapter;
import com.mikepenz.fastadapter.expandable.ExpandableExtension;
import com.mikepenz.fastadapter.expandable.ExpandableExtensionFactory;
import com.mikepenz.fastadapter.extensions.ExtensionsFactories;
import com.mikepenz.fastadapter.select.SelectExtension;
import com.mikepenz.fastadapter.select.SelectExtensionFactory;
import com.mikepenz.fastadapter.utils.DefaultIdDistributor;
import com.mikepenz.fastadapter.utils.DefaultIdDistributorImpl;
import com.mikepenz.materialdrawer.Drawer;
import com.mikepenz.materialdrawer.holder.DimenHolder;
import com.mikepenz.materialdrawer.model.AbstractDrawerItem;
import com.mikepenz.materialdrawer.model.DividerDrawerItem;
import com.mikepenz.materialdrawer.model.PrimaryDrawerItem;
import com.mikepenz.materialdrawer.model.SecondaryDrawerItem;
import com.mikepenz.materialdrawer.model.interfaces.IDrawerItem;
import com.mikepenz.materialdrawer.model.interfaces.Selectable;
import com.mikepenz.materialdrawer.util.DrawerUIUtils;
import com.mikepenz.materialize.Materialize;
import com.mikepenz.materialize.MaterializeBuilder;
import com.mikepenz.materialize.util.UIUtils;
import com.mikepenz.materialize.view.ScrimInsetsRelativeLayout;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import kotlin.Metadata;
import kotlin.TypeCastException;
import kotlin.jvm.functions.Function4;
import kotlin.jvm.internal.Intrinsics;
import kotlin.jvm.internal.MutablePropertyReference0;
import kotlin.jvm.internal.Ref;
import kotlin.jvm.internal.Reflection;
import kotlin.reflect.KDeclarationContainer;

/* JADX INFO: compiled from: DrawerBuilder.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000º\u0002\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\t\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0010\u000b\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0015\n\u0002\u0010\b\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0014\n\u0002\u0018\u0002\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b#\n\u0002\u0018\u0002\n\u0002\b\t\n\u0002\u0018\u0002\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0010\t\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b\u0011\n\u0002\u0018\u0002\n\u0002\b\b\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0010!\n\u0002\b\u001a\n\u0002\u0018\u0002\n\u0002\b\u0014\n\u0002\u0010\u0011\n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0018\u0002\n\u0002\b/\n\u0002\u0010 \n\u0002\bd\b\u0016\u0018\u00002\u00020\u0001B\u0007\b\u0016¢\u0006\u0002\u0010\u0002B\u000f\b\u0016\u0012\u0006\u0010\u0003\u001a\u00020\u0004¢\u0006\u0002\u0010\u0005J+\u0010Ë\u0002\u001a\u00020\u00002\u001c\u0010Ì\u0002\u001a\u000f\u0012\n\b\u0001\u0012\u0006\u0012\u0002\b\u00030\b0Í\u0002\"\u0006\u0012\u0002\b\u00030\b¢\u0006\u0003\u0010Î\u0002J\u001d\u0010Ï\u0002\u001a\u00030Ð\u00022\b\u0010Ñ\u0002\u001a\u00030Ò\u00022\u0007\u0010Ó\u0002\u001a\u00020+H\u0002J+\u0010Ô\u0002\u001a\u00020\u00002\u001c\u0010Õ\u0002\u001a\u000f\u0012\n\b\u0001\u0012\u0006\u0012\u0002\b\u00030\b0Í\u0002\"\u0006\u0012\u0002\b\u00030\b¢\u0006\u0003\u0010Î\u0002J\u0014\u0010Ö\u0002\u001a\u00030×\u00022\b\u0010Ø\u0002\u001a\u00030×\u0002H\u0016J\n\u0010Ù\u0002\u001a\u00030×\u0002H\u0016J\n\u0010Ú\u0002\u001a\u00030×\u0002H\u0016J\n\u0010Û\u0002\u001a\u00030×\u0002H\u0016J!\u0010Ü\u0002\u001a\u00020+2\u0007\u0010Ý\u0002\u001a\u00020G2\u0007\u0010Þ\u0002\u001a\u00020+H\u0000¢\u0006\u0003\bß\u0002J\u0010\u0010à\u0002\u001a\u00030Ð\u0002H\u0000¢\u0006\u0003\bá\u0002J\n\u0010â\u0002\u001a\u00030Ð\u0002H\u0002J\u001e\u0010ã\u0002\u001a\b\u0012\u0002\b\u0003\u0018\u00010\b2\u0007\u0010Ý\u0002\u001a\u00020GH\u0000¢\u0006\u0003\bä\u0002J#\u0010å\u0002\u001a\u00030Ð\u00022\b\u0010\u0003\u001a\u0004\u0018\u00010\u00042\u0007\u0010æ\u0002\u001a\u00020+H\u0000¢\u0006\u0003\bç\u0002J\n\u0010è\u0002\u001a\u00030Ð\u0002H\u0002J\u0014\u0010é\u0002\u001a\u00020\u00002\t\b\u0001\u0010ê\u0002\u001a\u00020GH\u0007J\n\u0010ë\u0002\u001a\u00030Ð\u0002H\u0002J\u0010\u0010ì\u0002\u001a\u00030Ð\u0002H\u0000¢\u0006\u0003\bí\u0002J\u001d\u0010î\u0002\u001a\u00020\u00002\u0007\u0010ï\u0002\u001a\u00020%2\t\b\u0002\u0010ð\u0002\u001a\u00020+H\u0007J\u0010\u0010ñ\u0002\u001a\u00020\u00002\u0007\u0010ò\u0002\u001a\u000201J\u0010\u0010ñ\u0002\u001a\u00020\u00002\u0007\u0010ó\u0002\u001a\u00020+J\u0010\u0010ô\u0002\u001a\u00020\u00002\u0007\u0010õ\u0002\u001a\u00020+J\u000f\u0010ö\u0002\u001a\u00020\u00002\u0006\u0010\u0003\u001a\u00020\u0004J\u001a\u0010÷\u0002\u001a\u00020\u00002\u0011\u0010ø\u0002\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u0007J\u0013\u0010ù\u0002\u001a\u00020\u00002\n\u0010\u0011\u001a\u0006\u0012\u0002\b\u00030\u0012J\u0010\u0010ú\u0002\u001a\u00020\u00002\u0007\u0010û\u0002\u001a\u00020+J\u0010\u0010ü\u0002\u001a\u00020\u00002\u0007\u0010ý\u0002\u001a\u00020MJ\u0010\u0010þ\u0002\u001a\u00020\u00002\u0007\u0010ÿ\u0002\u001a\u00020GJ\u0010\u0010\u0080\u0003\u001a\u00020\u00002\u0007\u0010\u0081\u0003\u001a\u00020GJ\u0010\u0010\u0082\u0003\u001a\u00020\u00002\u0007\u0010\u0083\u0003\u001a\u00020+J\u0010\u0010\u0084\u0003\u001a\u00020\u00002\u0007\u0010\u0085\u0003\u001a\u00020GJ\u001b\u0010\u0086\u0003\u001a\u00020\u00002\u0012\u0010Ì\u0002\u001a\r\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u0087\u0003J\u0010\u0010\u0088\u0003\u001a\u00020\u00002\u0007\u0010\u0089\u0003\u001a\u00020bJ\u0012\u0010\u0088\u0003\u001a\u00020\u00002\t\b\u0001\u0010\u008a\u0003\u001a\u00020GJ\u0010\u0010\u008b\u0003\u001a\u00020\u00002\u0007\u0010\u008c\u0003\u001a\u00020GJ\u0010\u0010\u008d\u0003\u001a\u00020\u00002\u0007\u0010\u008e\u0003\u001a\u00020GJ\u0012\u0010\u008f\u0003\u001a\u00020\u00002\t\b\u0001\u0010\u0090\u0003\u001a\u00020GJ\u0010\u0010\u0091\u0003\u001a\u00020\u00002\u0007\u0010\u0092\u0003\u001a\u00020+J\u0010\u0010\u0093\u0003\u001a\u00020\u00002\u0007\u0010\u0094\u0003\u001a\u00020MJ\u0012\u0010\u0093\u0003\u001a\u00020\u00002\t\b\u0001\u0010\u0095\u0003\u001a\u00020GJ\u0010\u0010\u0096\u0003\u001a\u00020\u00002\u0007\u0010\u0097\u0003\u001a\u00020+J\u0010\u0010\u0098\u0003\u001a\u00020\u00002\u0007\u0010\u0099\u0003\u001a\u00020+J\u0010\u0010\u009a\u0003\u001a\u00020\u00002\u0007\u0010\u009b\u0003\u001a\u00020+J\u0010\u0010\u009c\u0003\u001a\u00020\u00002\u0007\u0010\u009d\u0003\u001a\u00020+J\u0010\u0010\u009e\u0003\u001a\u00020\u00002\u0007\u0010\u009f\u0003\u001a\u00020+J\u0010\u0010 \u0003\u001a\u00020\u00002\u0007\u0010¡\u0003\u001a\u00020MJ\u0012\u0010 \u0003\u001a\u00020\u00002\t\b\u0001\u0010¢\u0003\u001a\u00020GJ\u0010\u0010£\u0003\u001a\u00020\u00002\u0007\u0010¤\u0003\u001a\u00020+J\u0011\u0010¥\u0003\u001a\u00020\u00002\b\u0010¦\u0003\u001a\u00030\u0098\u0001J\u0010\u0010§\u0003\u001a\u00020\u00002\u0007\u0010¨\u0003\u001a\u00020+J\u0010\u0010©\u0003\u001a\u00020\u00002\u0007\u0010ª\u0003\u001a\u00020+J\u0011\u0010«\u0003\u001a\u00020\u00002\b\u0010¬\u0003\u001a\u00030¢\u0001J\u0010\u0010\u00ad\u0003\u001a\u00020\u00002\u0007\u0010®\u0003\u001a\u00020+J\u0010\u0010¯\u0003\u001a\u00020\u00002\u0007\u0010°\u0003\u001a\u00020+J\u0011\u0010±\u0003\u001a\u00020\u00002\b\u0010²\u0003\u001a\u00030À\u0001J\u0011\u0010³\u0003\u001a\u00020\u00002\b\u0010´\u0003\u001a\u00030Æ\u0001J\u0011\u0010µ\u0003\u001a\u00020\u00002\b\u0010¶\u0003\u001a\u00030Ì\u0001J\u0011\u0010·\u0003\u001a\u00020\u00002\b\u0010¸\u0003\u001a\u00030Ò\u0001J\u0011\u0010¹\u0003\u001a\u00020\u00002\b\u0010º\u0003\u001a\u00030Ø\u0001J\u0011\u0010»\u0003\u001a\u00020\u00002\b\u0010¼\u0003\u001a\u00030Þ\u0001J\u0012\u0010»\u0003\u001a\u00020\u00002\t\b\u0001\u0010½\u0003\u001a\u00020GJ\u0013\u0010¾\u0003\u001a\u00020\u00002\n\u0010¿\u0003\u001a\u0005\u0018\u00010ä\u0001J\u0010\u0010À\u0003\u001a\u00020\u00002\u0007\u0010Á\u0003\u001a\u00020+J\u0011\u0010Â\u0003\u001a\u00020\u00002\b\u0010Ã\u0003\u001a\u00030ó\u0001J\u0010\u0010Ä\u0003\u001a\u00020\u00002\u0007\u0010Å\u0003\u001a\u00020GJ\u0011\u0010Æ\u0003\u001a\u00020\u00002\b\u0010Ç\u0003\u001a\u00030ü\u0001J\u0010\u0010È\u0003\u001a\u00020\u00002\u0007\u0010É\u0003\u001a\u00020+J\u0010\u0010Ê\u0003\u001a\u00020\u00002\u0007\u0010Ë\u0003\u001a\u00020+J\u0012\u0010Ì\u0003\u001a\u00020\u00002\t\b\u0001\u0010Í\u0003\u001a\u00020GJ\u0012\u0010Î\u0003\u001a\u00020\u00002\t\b\u0001\u0010Ï\u0003\u001a\u00020GJ\u0011\u0010Ð\u0003\u001a\u00020\u00002\b\u0010Ñ\u0003\u001a\u00030\u008e\u0002J\u0012\u0010Ò\u0003\u001a\u00020\u00002\t\b\u0001\u0010Ó\u0003\u001a\u00020GJ\u001b\u0010Ô\u0003\u001a\u00020\u00002\u0012\u0010Õ\u0002\u001a\r\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u009d\u0002J\u0011\u0010Õ\u0003\u001a\u00020\u00002\b\u0010Ö\u0003\u001a\u00030Þ\u0001J\u0012\u0010Õ\u0003\u001a\u00020\u00002\t\b\u0001\u0010×\u0003\u001a\u00020GJ\u0010\u0010Ø\u0003\u001a\u00020\u00002\u0007\u0010Ù\u0003\u001a\u00020+J\u0010\u0010Ú\u0003\u001a\u00020\u00002\u0007\u0010Û\u0003\u001a\u00020+J\u0010\u0010Ü\u0003\u001a\u00020\u00002\u0007\u0010Ý\u0003\u001a\u00020MJ\u0012\u0010Ü\u0003\u001a\u00020\u00002\t\b\u0001\u0010Þ\u0003\u001a\u00020GJ\u0010\u0010ß\u0003\u001a\u00020\u00002\u0007\u0010à\u0003\u001a\u00020+J\u0010\u0010á\u0003\u001a\u00020\u00002\u0007\u0010â\u0003\u001a\u00020+J\u0011\u0010ã\u0003\u001a\u00020\u00002\b\u0010ä\u0003\u001a\u00030¸\u0002J\u0010\u0010å\u0003\u001a\u00020\u00002\u0007\u0010æ\u0003\u001a\u00020+J\u0010\u0010ç\u0003\u001a\u00020\u00002\u0007\u0010è\u0003\u001a\u00020+J\u0010\u0010é\u0003\u001a\u00020\u00002\u0007\u0010ê\u0003\u001a\u00020+R$\u0010\u0006\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u0007X\u0080.¢\u0006\u000e\n\u0000\u001a\u0004\b\t\u0010\n\"\u0004\b\u000b\u0010\fR8\u0010\u000e\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u00072\u0010\u0010\r\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u00078@@@X\u0080\u000e¢\u0006\f\u001a\u0004\b\u000f\u0010\n\"\u0004\b\u0010\u0010\fR \u0010\u0011\u001a\b\u0012\u0002\b\u0003\u0018\u00010\u0012X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b\u0013\u0010\u0014\"\u0004\b\u0015\u0010\u0016R(\u0010\u0017\u001a\u0016\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u00188@X\u0080\u0004¢\u0006\u0006\u001a\u0004\b\u0019\u0010\u001aR(\u0010\u001b\u001a\u0016\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u00188@X\u0080\u0004¢\u0006\u0006\u001a\u0004\b\u001c\u0010\u001aR\u0017\u0010\u001d\u001a\b\u0012\u0004\u0012\u00020\u001f0\u001e¢\u0006\b\n\u0000\u001a\u0004\b \u0010!R(\u0010\"\u001a\u0016\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u00188@X\u0080\u0004¢\u0006\u0006\u001a\u0004\b#\u0010\u001aR\u001c\u0010$\u001a\u0004\u0018\u00010%X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b&\u0010'\"\u0004\b(\u0010)R\u001a\u0010*\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b,\u0010-\"\u0004\b.\u0010/R\u001c\u00100\u001a\u0004\u0018\u000101X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b2\u00103\"\u0004\b4\u00105R\u001a\u00106\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b7\u0010-\"\u0004\b8\u0010/R\u001c\u00109\u001a\u0004\u0018\u00010\u0004X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b:\u0010;\"\u0004\b<\u0010\u0005R\u001a\u0010=\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b>\u0010-\"\u0004\b?\u0010/R\u001a\u0010@\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bA\u0010-\"\u0004\bB\u0010/R\u001a\u0010C\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bD\u0010-\"\u0004\bE\u0010/R\u001a\u0010F\u001a\u00020GX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bH\u0010I\"\u0004\bJ\u0010KR\u001c\u0010L\u001a\u0004\u0018\u00010MX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bN\u0010O\"\u0004\bP\u0010QR\u001a\u0010R\u001a\u00020GX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bS\u0010I\"\u0004\bT\u0010KR\u001a\u0010U\u001a\u00020GX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bV\u0010I\"\u0004\bW\u0010KR\u001e\u0010X\u001a\u0004\u0018\u00010+X\u0080\u000e¢\u0006\u0010\n\u0002\u0010]\u001a\u0004\bY\u0010Z\"\u0004\b[\u0010\\R\u001a\u0010^\u001a\u00020GX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b_\u0010I\"\u0004\b`\u0010KR\u001a\u0010a\u001a\u00020bX\u0080.¢\u0006\u000e\n\u0000\u001a\u0004\bc\u0010d\"\u0004\be\u0010fR\u001a\u0010g\u001a\u00020GX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bh\u0010I\"\u0004\bi\u0010KR$\u0010j\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0kX\u0080.¢\u0006\u000e\n\u0000\u001a\u0004\bl\u0010m\"\u0004\bn\u0010oR\u001a\u0010p\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bq\u0010-\"\u0004\br\u0010/R.\u0010s\u001a\u0016\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0tX\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bu\u0010v\"\u0004\bw\u0010xR\u001a\u0010y\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\bz\u0010-\"\u0004\b{\u0010/R\u001a\u0010|\u001a\u00020+X\u0080\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b}\u0010-\"\u0004\b~\u0010/R\u001e\u0010\u007f\u001a\u0004\u0018\u00010MX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0080\u0001\u0010O\"\u0005\b\u0081\u0001\u0010QR\u001d\u0010\u0082\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0083\u0001\u0010-\"\u0005\b\u0084\u0001\u0010/R\u001d\u0010\u0085\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0086\u0001\u0010-\"\u0005\b\u0087\u0001\u0010/R\u001d\u0010\u0088\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0089\u0001\u0010-\"\u0005\b\u008a\u0001\u0010/R1\u0010\u008b\u0001\u001a\u0016\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0tX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u008c\u0001\u0010v\"\u0005\b\u008d\u0001\u0010xR\u001d\u0010\u008e\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u008f\u0001\u0010-\"\u0005\b\u0090\u0001\u0010/R\u001d\u0010\u0091\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0092\u0001\u0010-\"\u0005\b\u0093\u0001\u0010/R\u001f\u0010\u0094\u0001\u001a\u0004\u0018\u00010MX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0095\u0001\u0010O\"\u0005\b\u0096\u0001\u0010QR\"\u0010\u0097\u0001\u001a\u0005\u0018\u00010\u0098\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b\u0099\u0001\u0010\u009a\u0001\"\u0006\b\u009b\u0001\u0010\u009c\u0001R\u000f\u0010\u009d\u0001\u001a\u00020+X\u0082\u000e¢\u0006\u0002\n\u0000R1\u0010\u009e\u0001\u001a\u0016\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0tX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u009f\u0001\u0010v\"\u0005\b \u0001\u0010xR \u0010¡\u0001\u001a\u00030¢\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b£\u0001\u0010¤\u0001\"\u0006\b¥\u0001\u0010¦\u0001R\u001d\u0010§\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b¨\u0001\u0010-\"\u0005\b©\u0001\u0010/R \u0010ª\u0001\u001a\u00030«\u0001X\u0080.¢\u0006\u0012\n\u0000\u001a\u0006\b¬\u0001\u0010\u00ad\u0001\"\u0006\b®\u0001\u0010¯\u0001R \u0010°\u0001\u001a\u00030±\u0001X\u0080.¢\u0006\u0012\n\u0000\u001a\u0006\b²\u0001\u0010³\u0001\"\u0006\b´\u0001\u0010µ\u0001R\"\u0010¶\u0001\u001a\u0005\u0018\u00010·\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b¸\u0001\u0010¹\u0001\"\u0006\bº\u0001\u0010»\u0001R\u001d\u0010¼\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b½\u0001\u0010-\"\u0005\b¾\u0001\u0010/R\"\u0010¿\u0001\u001a\u0005\u0018\u00010À\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bÁ\u0001\u0010Â\u0001\"\u0006\bÃ\u0001\u0010Ä\u0001R\"\u0010Å\u0001\u001a\u0005\u0018\u00010Æ\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bÇ\u0001\u0010È\u0001\"\u0006\bÉ\u0001\u0010Ê\u0001R\"\u0010Ë\u0001\u001a\u0005\u0018\u00010Ì\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bÍ\u0001\u0010Î\u0001\"\u0006\bÏ\u0001\u0010Ð\u0001R\"\u0010Ñ\u0001\u001a\u0005\u0018\u00010Ò\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bÓ\u0001\u0010Ô\u0001\"\u0006\bÕ\u0001\u0010Ö\u0001R \u0010×\u0001\u001a\u00030Ø\u0001X\u0080.¢\u0006\u0012\n\u0000\u001a\u0006\bÙ\u0001\u0010Ú\u0001\"\u0006\bÛ\u0001\u0010Ü\u0001R \u0010Ý\u0001\u001a\u00030Þ\u0001X\u0080.¢\u0006\u0012\n\u0000\u001a\u0006\bß\u0001\u0010à\u0001\"\u0006\bá\u0001\u0010â\u0001R\"\u0010ã\u0001\u001a\u0005\u0018\u00010ä\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bå\u0001\u0010æ\u0001\"\u0006\bç\u0001\u0010è\u0001R\u001d\u0010é\u0001\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\bê\u0001\u0010-\"\u0005\bë\u0001\u0010/R*\u0010ì\u0001\u001a\r\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0í\u0001X\u0080.¢\u0006\u0012\n\u0000\u001a\u0006\bî\u0001\u0010ï\u0001\"\u0006\bð\u0001\u0010ñ\u0001R \u0010ò\u0001\u001a\u00030ó\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bô\u0001\u0010õ\u0001\"\u0006\bö\u0001\u0010÷\u0001R\u001d\u0010ø\u0001\u001a\u00020GX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\bù\u0001\u0010I\"\u0005\bú\u0001\u0010KR\"\u0010û\u0001\u001a\u0005\u0018\u00010ü\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\bý\u0001\u0010þ\u0001\"\u0006\bÿ\u0001\u0010\u0080\u0002R\u001d\u0010\u0081\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0082\u0002\u0010-\"\u0005\b\u0083\u0002\u0010/R\u001d\u0010\u0084\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0085\u0002\u0010-\"\u0005\b\u0086\u0002\u0010/R\u001d\u0010\u0087\u0002\u001a\u00020GX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0088\u0002\u0010I\"\u0005\b\u0089\u0002\u0010KR\u001d\u0010\u008a\u0002\u001a\u00020GX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u008b\u0002\u0010I\"\u0005\b\u008c\u0002\u0010KR\"\u0010\u008d\u0002\u001a\u0005\u0018\u00010\u008e\u0002X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b\u008f\u0002\u0010\u0090\u0002\"\u0006\b\u0091\u0002\u0010\u0092\u0002R\u001d\u0010\u0093\u0002\u001a\u00020GX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b\u0094\u0002\u0010I\"\u0005\b\u0095\u0002\u0010KR \u0010\u0096\u0002\u001a\u00030\u0097\u0002X\u0080.¢\u0006\u0012\n\u0000\u001a\u0006\b\u0098\u0002\u0010\u0099\u0002\"\u0006\b\u009a\u0002\u0010\u009b\u0002R*\u0010\u009c\u0002\u001a\r\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0\u009d\u0002X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b\u009e\u0002\u0010\u009f\u0002\"\u0006\b \u0002\u0010¡\u0002R\u001d\u0010¢\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b£\u0002\u0010-\"\u0005\b¤\u0002\u0010/R\u001d\u0010¥\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b¦\u0002\u0010-\"\u0005\b§\u0002\u0010/R\u001f\u0010¨\u0002\u001a\u0004\u0018\u00010MX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b©\u0002\u0010O\"\u0005\bª\u0002\u0010QR\"\u0010«\u0002\u001a\u0005\u0018\u00010Þ\u0001X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b¬\u0002\u0010à\u0001\"\u0006\b\u00ad\u0002\u0010â\u0001R\u001d\u0010®\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b¯\u0002\u0010-\"\u0005\b°\u0002\u0010/R\u001f\u0010±\u0002\u001a\u0004\u0018\u00010MX\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b²\u0002\u0010O\"\u0005\b³\u0002\u0010QR\u001d\u0010´\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\bµ\u0002\u0010-\"\u0005\b¶\u0002\u0010/R\"\u0010·\u0002\u001a\u0005\u0018\u00010¸\u0002X\u0080\u000e¢\u0006\u0012\n\u0000\u001a\u0006\b¹\u0002\u0010º\u0002\"\u0006\b»\u0002\u0010¼\u0002R\u001d\u0010½\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\b¾\u0002\u0010-\"\u0005\b¿\u0002\u0010/R\u001d\u0010À\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\bÁ\u0002\u0010-\"\u0005\bÂ\u0002\u0010/R\u001d\u0010Ã\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\bÄ\u0002\u0010-\"\u0005\bÅ\u0002\u0010/R\u001d\u0010Æ\u0002\u001a\u00020+X\u0080\u000e¢\u0006\u0010\n\u0000\u001a\u0005\bÇ\u0002\u0010-\"\u0005\bÈ\u0002\u0010/R\"\u0010É\u0002\u001a\r\u0012\b\u0012\u0006\u0012\u0002\b\u00030\b0í\u00018@X\u0080\u0004¢\u0006\b\u001a\u0006\bÊ\u0002\u0010ï\u0001¨\u0006ë\u0003"}, d2 = {"Lcom/mikepenz/materialdrawer/DrawerBuilder;", "", "()V", "activity", "Landroid/app/Activity;", "(Landroid/app/Activity;)V", "_adapter", "Lcom/mikepenz/fastadapter/FastAdapter;", "Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;", "get_adapter$materialdrawer", "()Lcom/mikepenz/fastadapter/FastAdapter;", "set_adapter$materialdrawer", "(Lcom/mikepenz/fastadapter/FastAdapter;)V", "value", "adapter", "getAdapter$materialdrawer", "setAdapter$materialdrawer", "adapterWrapper", "Landroidx/recyclerview/widget/RecyclerView$Adapter;", "getAdapterWrapper$materialdrawer", "()Landroidx/recyclerview/widget/RecyclerView$Adapter;", "setAdapterWrapper$materialdrawer", "(Landroidx/recyclerview/widget/RecyclerView$Adapter;)V", "footerAdapter", "Lcom/mikepenz/fastadapter/IItemAdapter;", "getFooterAdapter$materialdrawer", "()Lcom/mikepenz/fastadapter/IItemAdapter;", "headerAdapter", "getHeaderAdapter$materialdrawer", "idDistributor", "Lcom/mikepenz/fastadapter/utils/DefaultIdDistributor;", "Lcom/mikepenz/fastadapter/IIdentifyable;", "getIdDistributor", "()Lcom/mikepenz/fastadapter/utils/DefaultIdDistributor;", "itemAdapter", "getItemAdapter$materialdrawer", "mAccountHeader", "Lcom/mikepenz/materialdrawer/AccountHeader;", "getMAccountHeader$materialdrawer", "()Lcom/mikepenz/materialdrawer/AccountHeader;", "setMAccountHeader$materialdrawer", "(Lcom/mikepenz/materialdrawer/AccountHeader;)V", "mAccountHeaderSticky", "", "getMAccountHeaderSticky$materialdrawer", "()Z", "setMAccountHeaderSticky$materialdrawer", "(Z)V", "mActionBarDrawerToggle", "Landroidx/appcompat/app/ActionBarDrawerToggle;", "getMActionBarDrawerToggle$materialdrawer", "()Landroidx/appcompat/app/ActionBarDrawerToggle;", "setMActionBarDrawerToggle$materialdrawer", "(Landroidx/appcompat/app/ActionBarDrawerToggle;)V", "mActionBarDrawerToggleEnabled", "getMActionBarDrawerToggleEnabled$materialdrawer", "setMActionBarDrawerToggleEnabled$materialdrawer", "mActivity", "getMActivity$materialdrawer", "()Landroid/app/Activity;", "setMActivity$materialdrawer", "mAnimateActionBarDrawerToggle", "getMAnimateActionBarDrawerToggle$materialdrawer", "setMAnimateActionBarDrawerToggle$materialdrawer", "mAppended", "getMAppended$materialdrawer", "setMAppended$materialdrawer", "mCloseOnClick", "getMCloseOnClick$materialdrawer", "setMCloseOnClick$materialdrawer", "mCurrentStickyFooterSelection", "", "getMCurrentStickyFooterSelection$materialdrawer", "()I", "setMCurrentStickyFooterSelection$materialdrawer", "(I)V", "mCustomView", "Landroid/view/View;", "getMCustomView$materialdrawer", "()Landroid/view/View;", "setMCustomView$materialdrawer", "(Landroid/view/View;)V", "mDelayDrawerClickEvent", "getMDelayDrawerClickEvent$materialdrawer", "setMDelayDrawerClickEvent$materialdrawer", "mDelayOnDrawerClose", "getMDelayOnDrawerClose$materialdrawer", "setMDelayOnDrawerClose$materialdrawer", "mDisplayBelowStatusBar", "getMDisplayBelowStatusBar$materialdrawer", "()Ljava/lang/Boolean;", "setMDisplayBelowStatusBar$materialdrawer", "(Ljava/lang/Boolean;)V", "Ljava/lang/Boolean;", "mDrawerGravity", "getMDrawerGravity$materialdrawer", "setMDrawerGravity$materialdrawer", "mDrawerLayout", "Landroidx/drawerlayout/widget/DrawerLayout;", "getMDrawerLayout$materialdrawer", "()Landroidx/drawerlayout/widget/DrawerLayout;", "setMDrawerLayout$materialdrawer", "(Landroidx/drawerlayout/widget/DrawerLayout;)V", "mDrawerWidth", "getMDrawerWidth$materialdrawer", "setMDrawerWidth$materialdrawer", "mExpandableExtension", "Lcom/mikepenz/fastadapter/expandable/ExpandableExtension;", "getMExpandableExtension$materialdrawer", "()Lcom/mikepenz/fastadapter/expandable/ExpandableExtension;", "setMExpandableExtension$materialdrawer", "(Lcom/mikepenz/fastadapter/expandable/ExpandableExtension;)V", "mFireInitialOnClick", "getMFireInitialOnClick$materialdrawer", "setMFireInitialOnClick$materialdrawer", "mFooterAdapter", "Lcom/mikepenz/fastadapter/adapters/ModelAdapter;", "getMFooterAdapter$materialdrawer", "()Lcom/mikepenz/fastadapter/adapters/ModelAdapter;", "setMFooterAdapter$materialdrawer", "(Lcom/mikepenz/fastadapter/adapters/ModelAdapter;)V", "mFooterClickable", "getMFooterClickable$materialdrawer", "setMFooterClickable$materialdrawer", "mFooterDivider", "getMFooterDivider$materialdrawer", "setMFooterDivider$materialdrawer", "mFooterView", "getMFooterView$materialdrawer", "setMFooterView$materialdrawer", "mFullscreen", "getMFullscreen$materialdrawer", "setMFullscreen$materialdrawer", "mGenerateMiniDrawer", "getMGenerateMiniDrawer$materialdrawer", "setMGenerateMiniDrawer$materialdrawer", "mHasStableIds", "getMHasStableIds$materialdrawer", "setMHasStableIds$materialdrawer", "mHeaderAdapter", "getMHeaderAdapter$materialdrawer", "setMHeaderAdapter$materialdrawer", "mHeaderDivider", "getMHeaderDivider$materialdrawer", "setMHeaderDivider$materialdrawer", "mHeaderPadding", "getMHeaderPadding$materialdrawer", "setMHeaderPadding$materialdrawer", "mHeaderView", "getMHeaderView$materialdrawer", "setMHeaderView$materialdrawer", "mHeiderHeight", "Lcom/mikepenz/materialdrawer/holder/DimenHolder;", "getMHeiderHeight$materialdrawer", "()Lcom/mikepenz/materialdrawer/holder/DimenHolder;", "setMHeiderHeight$materialdrawer", "(Lcom/mikepenz/materialdrawer/holder/DimenHolder;)V", "mInnerShadow", "mItemAdapter", "getMItemAdapter$materialdrawer", "setMItemAdapter$materialdrawer", "mItemAnimator", "Landroidx/recyclerview/widget/RecyclerView$ItemAnimator;", "getMItemAnimator$materialdrawer", "()Landroidx/recyclerview/widget/RecyclerView$ItemAnimator;", "setMItemAnimator$materialdrawer", "(Landroidx/recyclerview/widget/RecyclerView$ItemAnimator;)V", "mKeepStickyItemsVisible", "getMKeepStickyItemsVisible$materialdrawer", "setMKeepStickyItemsVisible$materialdrawer", "mLayoutManager", "Landroidx/recyclerview/widget/RecyclerView$LayoutManager;", "getMLayoutManager$materialdrawer", "()Landroidx/recyclerview/widget/RecyclerView$LayoutManager;", "setMLayoutManager$materialdrawer", "(Landroidx/recyclerview/widget/RecyclerView$LayoutManager;)V", "mMaterialize", "Lcom/mikepenz/materialize/Materialize;", "getMMaterialize$materialdrawer", "()Lcom/mikepenz/materialize/Materialize;", "setMMaterialize$materialdrawer", "(Lcom/mikepenz/materialize/Materialize;)V", "mMiniDrawer", "Lcom/mikepenz/materialdrawer/MiniDrawer;", "getMMiniDrawer$materialdrawer", "()Lcom/mikepenz/materialdrawer/MiniDrawer;", "setMMiniDrawer$materialdrawer", "(Lcom/mikepenz/materialdrawer/MiniDrawer;)V", "mMultiSelect", "getMMultiSelect$materialdrawer", "setMMultiSelect$materialdrawer", "mOnDrawerItemClickListener", "Lcom/mikepenz/materialdrawer/Drawer$OnDrawerItemClickListener;", "getMOnDrawerItemClickListener$materialdrawer", "()Lcom/mikepenz/materialdrawer/Drawer$OnDrawerItemClickListener;", "setMOnDrawerItemClickListener$materialdrawer", "(Lcom/mikepenz/materialdrawer/Drawer$OnDrawerItemClickListener;)V", "mOnDrawerItemLongClickListener", "Lcom/mikepenz/materialdrawer/Drawer$OnDrawerItemLongClickListener;", "getMOnDrawerItemLongClickListener$materialdrawer", "()Lcom/mikepenz/materialdrawer/Drawer$OnDrawerItemLongClickListener;", "setMOnDrawerItemLongClickListener$materialdrawer", "(Lcom/mikepenz/materialdrawer/Drawer$OnDrawerItemLongClickListener;)V", "mOnDrawerListener", "Lcom/mikepenz/materialdrawer/Drawer$OnDrawerListener;", "getMOnDrawerListener$materialdrawer", "()Lcom/mikepenz/materialdrawer/Drawer$OnDrawerListener;", "setMOnDrawerListener$materialdrawer", "(Lcom/mikepenz/materialdrawer/Drawer$OnDrawerListener;)V", "mOnDrawerNavigationListener", "Lcom/mikepenz/materialdrawer/Drawer$OnDrawerNavigationListener;", "getMOnDrawerNavigationListener$materialdrawer", "()Lcom/mikepenz/materialdrawer/Drawer$OnDrawerNavigationListener;", "setMOnDrawerNavigationListener$materialdrawer", "(Lcom/mikepenz/materialdrawer/Drawer$OnDrawerNavigationListener;)V", "mRecyclerView", "Landroidx/recyclerview/widget/RecyclerView;", "getMRecyclerView$materialdrawer", "()Landroidx/recyclerview/widget/RecyclerView;", "setMRecyclerView$materialdrawer", "(Landroidx/recyclerview/widget/RecyclerView;)V", "mRootView", "Landroid/view/ViewGroup;", "getMRootView$materialdrawer", "()Landroid/view/ViewGroup;", "setMRootView$materialdrawer", "(Landroid/view/ViewGroup;)V", "mSavedInstance", "Landroid/os/Bundle;", "getMSavedInstance$materialdrawer", "()Landroid/os/Bundle;", "setMSavedInstance$materialdrawer", "(Landroid/os/Bundle;)V", "mScrollToTopAfterClick", "getMScrollToTopAfterClick$materialdrawer", "setMScrollToTopAfterClick$materialdrawer", "mSelectExtension", "Lcom/mikepenz/fastadapter/select/SelectExtension;", "getMSelectExtension$materialdrawer", "()Lcom/mikepenz/fastadapter/select/SelectExtension;", "setMSelectExtension$materialdrawer", "(Lcom/mikepenz/fastadapter/select/SelectExtension;)V", "mSelectedItemIdentifier", "", "getMSelectedItemIdentifier$materialdrawer", "()J", "setMSelectedItemIdentifier$materialdrawer", "(J)V", "mSelectedItemPosition", "getMSelectedItemPosition$materialdrawer", "setMSelectedItemPosition$materialdrawer", "mSharedPreferences", "Landroid/content/SharedPreferences;", "getMSharedPreferences$materialdrawer", "()Landroid/content/SharedPreferences;", "setMSharedPreferences$materialdrawer", "(Landroid/content/SharedPreferences;)V", "mShowDrawerOnFirstLaunch", "getMShowDrawerOnFirstLaunch$materialdrawer", "setMShowDrawerOnFirstLaunch$materialdrawer", "mShowDrawerUntilDraggedOpened", "getMShowDrawerUntilDraggedOpened$materialdrawer", "setMShowDrawerUntilDraggedOpened$materialdrawer", "mSliderBackgroundColor", "getMSliderBackgroundColor$materialdrawer", "setMSliderBackgroundColor$materialdrawer", "mSliderBackgroundColorRes", "getMSliderBackgroundColorRes$materialdrawer", "setMSliderBackgroundColorRes$materialdrawer", "mSliderBackgroundDrawable", "Landroid/graphics/drawable/Drawable;", "getMSliderBackgroundDrawable$materialdrawer", "()Landroid/graphics/drawable/Drawable;", "setMSliderBackgroundDrawable$materialdrawer", "(Landroid/graphics/drawable/Drawable;)V", "mSliderBackgroundDrawableRes", "getMSliderBackgroundDrawableRes$materialdrawer", "setMSliderBackgroundDrawableRes$materialdrawer", "mSliderLayout", "Lcom/mikepenz/materialize/view/ScrimInsetsRelativeLayout;", "getMSliderLayout$materialdrawer", "()Lcom/mikepenz/materialize/view/ScrimInsetsRelativeLayout;", "setMSliderLayout$materialdrawer", "(Lcom/mikepenz/materialize/view/ScrimInsetsRelativeLayout;)V", "mStickyDrawerItems", "", "getMStickyDrawerItems$materialdrawer", "()Ljava/util/List;", "setMStickyDrawerItems$materialdrawer", "(Ljava/util/List;)V", "mStickyFooterDivider", "getMStickyFooterDivider$materialdrawer", "setMStickyFooterDivider$materialdrawer", "mStickyFooterShadow", "getMStickyFooterShadow$materialdrawer", "setMStickyFooterShadow$materialdrawer", "mStickyFooterShadowView", "getMStickyFooterShadowView$materialdrawer", "setMStickyFooterShadowView$materialdrawer", "mStickyFooterView", "getMStickyFooterView$materialdrawer", "setMStickyFooterView$materialdrawer", "mStickyHeaderShadow", "getMStickyHeaderShadow$materialdrawer", "setMStickyHeaderShadow$materialdrawer", "mStickyHeaderView", "getMStickyHeaderView$materialdrawer", "setMStickyHeaderView$materialdrawer", "mSystemUIHidden", "getMSystemUIHidden$materialdrawer", "setMSystemUIHidden$materialdrawer", "mToolbar", "Landroidx/appcompat/widget/Toolbar;", "getMToolbar$materialdrawer", "()Landroidx/appcompat/widget/Toolbar;", "setMToolbar$materialdrawer", "(Landroidx/appcompat/widget/Toolbar;)V", "mTranslucentNavigationBar", "getMTranslucentNavigationBar$materialdrawer", "setMTranslucentNavigationBar$materialdrawer", "mTranslucentNavigationBarProgrammatically", "getMTranslucentNavigationBarProgrammatically$materialdrawer", "setMTranslucentNavigationBarProgrammatically$materialdrawer", "mTranslucentStatusBar", "getMTranslucentStatusBar$materialdrawer", "setMTranslucentStatusBar$materialdrawer", "mUsed", "getMUsed$materialdrawer", "setMUsed$materialdrawer", "selectExtension", "getSelectExtension$materialdrawer", "addDrawerItems", "drawerItems", "", "([Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;)Lcom/mikepenz/materialdrawer/DrawerBuilder;", "addMenuItems", "", "mMenu", "Landroid/view/Menu;", "subMenu", "addStickyDrawerItems", "stickyDrawerItems", "append", "Lcom/mikepenz/materialdrawer/Drawer;", "result", "build", "buildForFragment", "buildView", "checkDrawerItem", "position", "includeOffset", "checkDrawerItem$materialdrawer", "closeDrawerDelayed", "closeDrawerDelayed$materialdrawer", "createContent", "getDrawerItem", "getDrawerItem$materialdrawer", "handleDrawerNavigation", "recreateActionBarDrawerToggle", "handleDrawerNavigation$materialdrawer", "handleShowOnLaunch", "inflateMenu", "menuRes", "initAdapter", "resetStickyFooterSelection", "resetStickyFooterSelection$materialdrawer", "withAccountHeader", "accountHeader", "accountHeaderSticky", "withActionBarDrawerToggle", "actionBarDrawerToggle", "actionBarDrawerToggleEnabled", "withActionBarDrawerToggleAnimated", "actionBarDrawerToggleAnimated", "withActivity", "withAdapter", "adaptr", "withAdapterWrapper", "withCloseOnClick", "closeOnClick", "withCustomView", "customView", "withDelayDrawerClickEvent", "delayDrawerClickEvent", "withDelayOnDrawerClose", "delayOnDrawerClose", "withDisplayBelowStatusBar", "displayBelowStatusBar", "withDrawerGravity", "gravity", "withDrawerItems", "", "withDrawerLayout", "drawerLayout", "resLayout", "withDrawerWidthDp", "drawerWidthDp", "withDrawerWidthPx", "drawerWidthPx", "withDrawerWidthRes", "drawerWidthRes", "withFireOnInitialOnClick", "fireOnInitialOnClick", "withFooter", "footerView", "footerViewRes", "withFooterClickable", "footerClickable", "withFooterDivider", "footerDivider", "withFullscreen", "fullscreen", "withGenerateMiniDrawer", "generateMiniDrawer", "withHasStableIds", "hasStableIds", "withHeader", "headerView", "headerViewRes", "withHeaderDivider", "headerDivider", "withHeaderHeight", "headerHeight", "withHeaderPadding", "headerPadding", "withInnerShadow", "innerShadow", "withItemAnimator", "itemAnimator", "withKeepStickyItemsVisible", "keepStickyItemsVisible", "withMultiSelect", "multiSelect", "withOnDrawerItemClickListener", "onDrawerItemClickListener", "withOnDrawerItemLongClickListener", "onDrawerItemLongClickListener", "withOnDrawerListener", "onDrawerListener", "withOnDrawerNavigationListener", "onDrawerNavigationListener", "withRecyclerView", "recyclerView", "withRootView", "rootView", "rootViewRes", "withSavedInstance", "savedInstance", "withScrollToTopAfterClick", "scrollToTopAfterClick", "withSelectedItem", "selectedItemIdentifier", "withSelectedItemByPosition", "selectedItemPosition", "withSharedPreferences", "sharedPreferences", "withShowDrawerOnFirstLaunch", "showDrawerOnFirstLaunch", "withShowDrawerUntilDraggedOpened", "showDrawerUntilDraggedOpened", "withSliderBackgroundColor", "sliderBackgroundColor", "withSliderBackgroundColorRes", "sliderBackgroundColorRes", "withSliderBackgroundDrawable", "sliderBackgroundDrawable", "withSliderBackgroundDrawableRes", "sliderBackgroundDrawableRes", "withStickyDrawerItems", "withStickyFooter", "stickyFooter", "stickyFooterRes", "withStickyFooterDivider", "stickyFooterDivider", "withStickyFooterShadow", "stickyFooterShadow", "withStickyHeader", "stickyHeader", "stickyHeaderRes", "withStickyHeaderShadow", "stickyHeaderShadow", "withSystemUIHidden", "systemUIHidden", "withToolbar", "toolbar", "withTranslucentNavigationBar", "translucentNavigationBar", "withTranslucentNavigationBarProgrammatically", "translucentNavigationBarProgrammatically", "withTranslucentStatusBar", "translucentStatusBar", "materialdrawer"}, k = 1, mv = {1, 1, 16})
public class DrawerBuilder {
    public FastAdapter<IDrawerItem<?>> _adapter;
    private RecyclerView.Adapter<?> adapterWrapper;
    private final DefaultIdDistributor<IIdentifyable> idDistributor;
    private AccountHeader mAccountHeader;
    private boolean mAccountHeaderSticky;
    private ActionBarDrawerToggle mActionBarDrawerToggle;
    private boolean mActionBarDrawerToggleEnabled;
    private Activity mActivity;
    private boolean mAnimateActionBarDrawerToggle;
    private boolean mAppended;
    private boolean mCloseOnClick;
    private int mCurrentStickyFooterSelection;
    private View mCustomView;
    private int mDelayDrawerClickEvent;
    private int mDelayOnDrawerClose;
    private Boolean mDisplayBelowStatusBar;
    private int mDrawerGravity;
    public DrawerLayout mDrawerLayout;
    private int mDrawerWidth;
    public ExpandableExtension<IDrawerItem<?>> mExpandableExtension;
    private boolean mFireInitialOnClick;
    private ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> mFooterAdapter;
    private boolean mFooterClickable;
    private boolean mFooterDivider;
    private View mFooterView;
    private boolean mFullscreen;
    private boolean mGenerateMiniDrawer;
    private boolean mHasStableIds;
    private ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> mHeaderAdapter;
    private boolean mHeaderDivider;
    private boolean mHeaderPadding;
    private View mHeaderView;
    private DimenHolder mHeiderHeight;
    private boolean mInnerShadow;
    private ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> mItemAdapter;
    private RecyclerView.ItemAnimator mItemAnimator;
    private boolean mKeepStickyItemsVisible;
    public RecyclerView.LayoutManager mLayoutManager;
    public Materialize mMaterialize;
    private MiniDrawer mMiniDrawer;
    private boolean mMultiSelect;
    private Drawer.OnDrawerItemClickListener mOnDrawerItemClickListener;
    private Drawer.OnDrawerItemLongClickListener mOnDrawerItemLongClickListener;
    private Drawer.OnDrawerListener mOnDrawerListener;
    private Drawer.OnDrawerNavigationListener mOnDrawerNavigationListener;
    public RecyclerView mRecyclerView;
    public ViewGroup mRootView;
    private Bundle mSavedInstance;
    private boolean mScrollToTopAfterClick;
    public SelectExtension<IDrawerItem<?>> mSelectExtension;
    private long mSelectedItemIdentifier;
    private int mSelectedItemPosition;
    private SharedPreferences mSharedPreferences;
    private boolean mShowDrawerOnFirstLaunch;
    private boolean mShowDrawerUntilDraggedOpened;
    private int mSliderBackgroundColor;
    private int mSliderBackgroundColorRes;
    private Drawable mSliderBackgroundDrawable;
    private int mSliderBackgroundDrawableRes;
    public ScrimInsetsRelativeLayout mSliderLayout;
    private List<IDrawerItem<?>> mStickyDrawerItems;
    private boolean mStickyFooterDivider;
    private boolean mStickyFooterShadow;
    private View mStickyFooterShadowView;
    private ViewGroup mStickyFooterView;
    private boolean mStickyHeaderShadow;
    private View mStickyHeaderView;
    private boolean mSystemUIHidden;
    private Toolbar mToolbar;
    private boolean mTranslucentNavigationBar;
    private boolean mTranslucentNavigationBarProgrammatically;
    private boolean mTranslucentStatusBar;
    private boolean mUsed;

    public final DrawerBuilder withAccountHeader(AccountHeader accountHeader) {
        return withAccountHeader$default(this, accountHeader, false, 2, null);
    }

    /* JADX INFO: renamed from: getMUsed$materialdrawer, reason: from getter */
    public final boolean getMUsed() {
        return this.mUsed;
    }

    public final void setMUsed$materialdrawer(boolean z) {
        this.mUsed = z;
    }

    /* JADX INFO: renamed from: getMCurrentStickyFooterSelection$materialdrawer, reason: from getter */
    public final int getMCurrentStickyFooterSelection() {
        return this.mCurrentStickyFooterSelection;
    }

    public final void setMCurrentStickyFooterSelection$materialdrawer(int i) {
        this.mCurrentStickyFooterSelection = i;
    }

    /* JADX INFO: renamed from: getMAppended$materialdrawer, reason: from getter */
    public final boolean getMAppended() {
        return this.mAppended;
    }

    public final void setMAppended$materialdrawer(boolean z) {
        this.mAppended = z;
    }

    /* JADX INFO: renamed from: getMActivity$materialdrawer, reason: from getter */
    public final Activity getMActivity() {
        return this.mActivity;
    }

    public final void setMActivity$materialdrawer(Activity activity) {
        this.mActivity = activity;
    }

    public final RecyclerView.LayoutManager getMLayoutManager$materialdrawer() {
        RecyclerView.LayoutManager layoutManager = this.mLayoutManager;
        if (layoutManager == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mLayoutManager");
        }
        return layoutManager;
    }

    public final void setMLayoutManager$materialdrawer(RecyclerView.LayoutManager layoutManager) {
        Intrinsics.checkParameterIsNotNull(layoutManager, "<set-?>");
        this.mLayoutManager = layoutManager;
    }

    public final ViewGroup getMRootView$materialdrawer() {
        ViewGroup viewGroup = this.mRootView;
        if (viewGroup == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRootView");
        }
        return viewGroup;
    }

    public final void setMRootView$materialdrawer(ViewGroup viewGroup) {
        Intrinsics.checkParameterIsNotNull(viewGroup, "<set-?>");
        this.mRootView = viewGroup;
    }

    public final Materialize getMMaterialize$materialdrawer() {
        Materialize materialize = this.mMaterialize;
        if (materialize == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mMaterialize");
        }
        return materialize;
    }

    public final void setMMaterialize$materialdrawer(Materialize materialize) {
        Intrinsics.checkParameterIsNotNull(materialize, "<set-?>");
        this.mMaterialize = materialize;
    }

    public final DefaultIdDistributor<IIdentifyable> getIdDistributor() {
        return this.idDistributor;
    }

    /* JADX INFO: renamed from: getMTranslucentStatusBar$materialdrawer, reason: from getter */
    public final boolean getMTranslucentStatusBar() {
        return this.mTranslucentStatusBar;
    }

    public final void setMTranslucentStatusBar$materialdrawer(boolean z) {
        this.mTranslucentStatusBar = z;
    }

    /* JADX INFO: renamed from: getMDisplayBelowStatusBar$materialdrawer, reason: from getter */
    public final Boolean getMDisplayBelowStatusBar() {
        return this.mDisplayBelowStatusBar;
    }

    public final void setMDisplayBelowStatusBar$materialdrawer(Boolean bool) {
        this.mDisplayBelowStatusBar = bool;
    }

    /* JADX INFO: renamed from: getMToolbar$materialdrawer, reason: from getter */
    public final Toolbar getMToolbar() {
        return this.mToolbar;
    }

    public final void setMToolbar$materialdrawer(Toolbar toolbar) {
        this.mToolbar = toolbar;
    }

    /* JADX INFO: renamed from: getMTranslucentNavigationBar$materialdrawer, reason: from getter */
    public final boolean getMTranslucentNavigationBar() {
        return this.mTranslucentNavigationBar;
    }

    public final void setMTranslucentNavigationBar$materialdrawer(boolean z) {
        this.mTranslucentNavigationBar = z;
    }

    /* JADX INFO: renamed from: getMTranslucentNavigationBarProgrammatically$materialdrawer, reason: from getter */
    public final boolean getMTranslucentNavigationBarProgrammatically() {
        return this.mTranslucentNavigationBarProgrammatically;
    }

    public final void setMTranslucentNavigationBarProgrammatically$materialdrawer(boolean z) {
        this.mTranslucentNavigationBarProgrammatically = z;
    }

    /* JADX INFO: renamed from: getMFullscreen$materialdrawer, reason: from getter */
    public final boolean getMFullscreen() {
        return this.mFullscreen;
    }

    public final void setMFullscreen$materialdrawer(boolean z) {
        this.mFullscreen = z;
    }

    /* JADX INFO: renamed from: getMSystemUIHidden$materialdrawer, reason: from getter */
    public final boolean getMSystemUIHidden() {
        return this.mSystemUIHidden;
    }

    public final void setMSystemUIHidden$materialdrawer(boolean z) {
        this.mSystemUIHidden = z;
    }

    /* JADX INFO: renamed from: getMCustomView$materialdrawer, reason: from getter */
    public final View getMCustomView() {
        return this.mCustomView;
    }

    public final void setMCustomView$materialdrawer(View view) {
        this.mCustomView = view;
    }

    public final DrawerLayout getMDrawerLayout$materialdrawer() {
        DrawerLayout drawerLayout = this.mDrawerLayout;
        if (drawerLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        return drawerLayout;
    }

    public final void setMDrawerLayout$materialdrawer(DrawerLayout drawerLayout) {
        Intrinsics.checkParameterIsNotNull(drawerLayout, "<set-?>");
        this.mDrawerLayout = drawerLayout;
    }

    public final ScrimInsetsRelativeLayout getMSliderLayout$materialdrawer() {
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = this.mSliderLayout;
        if (scrimInsetsRelativeLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        return scrimInsetsRelativeLayout;
    }

    public final void setMSliderLayout$materialdrawer(ScrimInsetsRelativeLayout scrimInsetsRelativeLayout) {
        Intrinsics.checkParameterIsNotNull(scrimInsetsRelativeLayout, "<set-?>");
        this.mSliderLayout = scrimInsetsRelativeLayout;
    }

    /* JADX INFO: renamed from: getMSliderBackgroundColor$materialdrawer, reason: from getter */
    public final int getMSliderBackgroundColor() {
        return this.mSliderBackgroundColor;
    }

    public final void setMSliderBackgroundColor$materialdrawer(int i) {
        this.mSliderBackgroundColor = i;
    }

    /* JADX INFO: renamed from: getMSliderBackgroundColorRes$materialdrawer, reason: from getter */
    public final int getMSliderBackgroundColorRes() {
        return this.mSliderBackgroundColorRes;
    }

    public final void setMSliderBackgroundColorRes$materialdrawer(int i) {
        this.mSliderBackgroundColorRes = i;
    }

    /* JADX INFO: renamed from: getMSliderBackgroundDrawable$materialdrawer, reason: from getter */
    public final Drawable getMSliderBackgroundDrawable() {
        return this.mSliderBackgroundDrawable;
    }

    public final void setMSliderBackgroundDrawable$materialdrawer(Drawable drawable) {
        this.mSliderBackgroundDrawable = drawable;
    }

    /* JADX INFO: renamed from: getMSliderBackgroundDrawableRes$materialdrawer, reason: from getter */
    public final int getMSliderBackgroundDrawableRes() {
        return this.mSliderBackgroundDrawableRes;
    }

    public final void setMSliderBackgroundDrawableRes$materialdrawer(int i) {
        this.mSliderBackgroundDrawableRes = i;
    }

    /* JADX INFO: renamed from: getMDrawerWidth$materialdrawer, reason: from getter */
    public final int getMDrawerWidth() {
        return this.mDrawerWidth;
    }

    public final void setMDrawerWidth$materialdrawer(int i) {
        this.mDrawerWidth = i;
    }

    /* JADX INFO: renamed from: getMDrawerGravity$materialdrawer, reason: from getter */
    public final int getMDrawerGravity() {
        return this.mDrawerGravity;
    }

    public final void setMDrawerGravity$materialdrawer(int i) {
        this.mDrawerGravity = i;
    }

    /* JADX INFO: renamed from: getMAccountHeader$materialdrawer, reason: from getter */
    public final AccountHeader getMAccountHeader() {
        return this.mAccountHeader;
    }

    public final void setMAccountHeader$materialdrawer(AccountHeader accountHeader) {
        this.mAccountHeader = accountHeader;
    }

    /* JADX INFO: renamed from: getMAccountHeaderSticky$materialdrawer, reason: from getter */
    public final boolean getMAccountHeaderSticky() {
        return this.mAccountHeaderSticky;
    }

    public final void setMAccountHeaderSticky$materialdrawer(boolean z) {
        this.mAccountHeaderSticky = z;
    }

    /* JADX INFO: renamed from: getMAnimateActionBarDrawerToggle$materialdrawer, reason: from getter */
    public final boolean getMAnimateActionBarDrawerToggle() {
        return this.mAnimateActionBarDrawerToggle;
    }

    public final void setMAnimateActionBarDrawerToggle$materialdrawer(boolean z) {
        this.mAnimateActionBarDrawerToggle = z;
    }

    /* JADX INFO: renamed from: getMActionBarDrawerToggleEnabled$materialdrawer, reason: from getter */
    public final boolean getMActionBarDrawerToggleEnabled() {
        return this.mActionBarDrawerToggleEnabled;
    }

    public final void setMActionBarDrawerToggleEnabled$materialdrawer(boolean z) {
        this.mActionBarDrawerToggleEnabled = z;
    }

    /* JADX INFO: renamed from: getMActionBarDrawerToggle$materialdrawer, reason: from getter */
    public final ActionBarDrawerToggle getMActionBarDrawerToggle() {
        return this.mActionBarDrawerToggle;
    }

    public final void setMActionBarDrawerToggle$materialdrawer(ActionBarDrawerToggle actionBarDrawerToggle) {
        this.mActionBarDrawerToggle = actionBarDrawerToggle;
    }

    /* JADX INFO: renamed from: getMScrollToTopAfterClick$materialdrawer, reason: from getter */
    public final boolean getMScrollToTopAfterClick() {
        return this.mScrollToTopAfterClick;
    }

    public final void setMScrollToTopAfterClick$materialdrawer(boolean z) {
        this.mScrollToTopAfterClick = z;
    }

    /* JADX INFO: renamed from: getMHeaderView$materialdrawer, reason: from getter */
    public final View getMHeaderView() {
        return this.mHeaderView;
    }

    public final void setMHeaderView$materialdrawer(View view) {
        this.mHeaderView = view;
    }

    /* JADX INFO: renamed from: getMHeaderDivider$materialdrawer, reason: from getter */
    public final boolean getMHeaderDivider() {
        return this.mHeaderDivider;
    }

    public final void setMHeaderDivider$materialdrawer(boolean z) {
        this.mHeaderDivider = z;
    }

    /* JADX INFO: renamed from: getMHeaderPadding$materialdrawer, reason: from getter */
    public final boolean getMHeaderPadding() {
        return this.mHeaderPadding;
    }

    public final void setMHeaderPadding$materialdrawer(boolean z) {
        this.mHeaderPadding = z;
    }

    /* JADX INFO: renamed from: getMHeiderHeight$materialdrawer, reason: from getter */
    public final DimenHolder getMHeiderHeight() {
        return this.mHeiderHeight;
    }

    public final void setMHeiderHeight$materialdrawer(DimenHolder dimenHolder) {
        this.mHeiderHeight = dimenHolder;
    }

    /* JADX INFO: renamed from: getMStickyHeaderView$materialdrawer, reason: from getter */
    public final View getMStickyHeaderView() {
        return this.mStickyHeaderView;
    }

    public final void setMStickyHeaderView$materialdrawer(View view) {
        this.mStickyHeaderView = view;
    }

    /* JADX INFO: renamed from: getMStickyHeaderShadow$materialdrawer, reason: from getter */
    public final boolean getMStickyHeaderShadow() {
        return this.mStickyHeaderShadow;
    }

    public final void setMStickyHeaderShadow$materialdrawer(boolean z) {
        this.mStickyHeaderShadow = z;
    }

    /* JADX INFO: renamed from: getMFooterView$materialdrawer, reason: from getter */
    public final View getMFooterView() {
        return this.mFooterView;
    }

    public final void setMFooterView$materialdrawer(View view) {
        this.mFooterView = view;
    }

    /* JADX INFO: renamed from: getMFooterDivider$materialdrawer, reason: from getter */
    public final boolean getMFooterDivider() {
        return this.mFooterDivider;
    }

    public final void setMFooterDivider$materialdrawer(boolean z) {
        this.mFooterDivider = z;
    }

    /* JADX INFO: renamed from: getMFooterClickable$materialdrawer, reason: from getter */
    public final boolean getMFooterClickable() {
        return this.mFooterClickable;
    }

    public final void setMFooterClickable$materialdrawer(boolean z) {
        this.mFooterClickable = z;
    }

    /* JADX INFO: renamed from: getMStickyFooterView$materialdrawer, reason: from getter */
    public final ViewGroup getMStickyFooterView() {
        return this.mStickyFooterView;
    }

    public final void setMStickyFooterView$materialdrawer(ViewGroup viewGroup) {
        this.mStickyFooterView = viewGroup;
    }

    /* JADX INFO: renamed from: getMStickyFooterDivider$materialdrawer, reason: from getter */
    public final boolean getMStickyFooterDivider() {
        return this.mStickyFooterDivider;
    }

    public final void setMStickyFooterDivider$materialdrawer(boolean z) {
        this.mStickyFooterDivider = z;
    }

    /* JADX INFO: renamed from: getMStickyFooterShadowView$materialdrawer, reason: from getter */
    public final View getMStickyFooterShadowView() {
        return this.mStickyFooterShadowView;
    }

    public final void setMStickyFooterShadowView$materialdrawer(View view) {
        this.mStickyFooterShadowView = view;
    }

    /* JADX INFO: renamed from: getMStickyFooterShadow$materialdrawer, reason: from getter */
    public final boolean getMStickyFooterShadow() {
        return this.mStickyFooterShadow;
    }

    public final void setMStickyFooterShadow$materialdrawer(boolean z) {
        this.mStickyFooterShadow = z;
    }

    /* JADX INFO: renamed from: getMFireInitialOnClick$materialdrawer, reason: from getter */
    public final boolean getMFireInitialOnClick() {
        return this.mFireInitialOnClick;
    }

    public final void setMFireInitialOnClick$materialdrawer(boolean z) {
        this.mFireInitialOnClick = z;
    }

    /* JADX INFO: renamed from: getMMultiSelect$materialdrawer, reason: from getter */
    public final boolean getMMultiSelect() {
        return this.mMultiSelect;
    }

    public final void setMMultiSelect$materialdrawer(boolean z) {
        this.mMultiSelect = z;
    }

    /* JADX INFO: renamed from: getMSelectedItemPosition$materialdrawer, reason: from getter */
    public final int getMSelectedItemPosition() {
        return this.mSelectedItemPosition;
    }

    public final void setMSelectedItemPosition$materialdrawer(int i) {
        this.mSelectedItemPosition = i;
    }

    /* JADX INFO: renamed from: getMSelectedItemIdentifier$materialdrawer, reason: from getter */
    public final long getMSelectedItemIdentifier() {
        return this.mSelectedItemIdentifier;
    }

    public final void setMSelectedItemIdentifier$materialdrawer(long j) {
        this.mSelectedItemIdentifier = j;
    }

    public final RecyclerView getMRecyclerView$materialdrawer() {
        RecyclerView recyclerView = this.mRecyclerView;
        if (recyclerView == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
        }
        return recyclerView;
    }

    public final void setMRecyclerView$materialdrawer(RecyclerView recyclerView) {
        Intrinsics.checkParameterIsNotNull(recyclerView, "<set-?>");
        this.mRecyclerView = recyclerView;
    }

    /* JADX INFO: renamed from: getMHasStableIds$materialdrawer, reason: from getter */
    public final boolean getMHasStableIds() {
        return this.mHasStableIds;
    }

    public final void setMHasStableIds$materialdrawer(boolean z) {
        this.mHasStableIds = z;
    }

    public final FastAdapter<IDrawerItem<?>> get_adapter$materialdrawer() {
        FastAdapter<IDrawerItem<?>> fastAdapter = this._adapter;
        if (fastAdapter == null) {
            Intrinsics.throwUninitializedPropertyAccessException("_adapter");
        }
        return fastAdapter;
    }

    public final void set_adapter$materialdrawer(FastAdapter<IDrawerItem<?>> fastAdapter) {
        Intrinsics.checkParameterIsNotNull(fastAdapter, "<set-?>");
        this._adapter = fastAdapter;
    }

    public final ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> getMHeaderAdapter$materialdrawer() {
        return this.mHeaderAdapter;
    }

    public final void setMHeaderAdapter$materialdrawer(ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> modelAdapter) {
        Intrinsics.checkParameterIsNotNull(modelAdapter, "<set-?>");
        this.mHeaderAdapter = modelAdapter;
    }

    public final ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> getMItemAdapter$materialdrawer() {
        return this.mItemAdapter;
    }

    public final void setMItemAdapter$materialdrawer(ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> modelAdapter) {
        Intrinsics.checkParameterIsNotNull(modelAdapter, "<set-?>");
        this.mItemAdapter = modelAdapter;
    }

    public final ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> getMFooterAdapter$materialdrawer() {
        return this.mFooterAdapter;
    }

    public final void setMFooterAdapter$materialdrawer(ModelAdapter<IDrawerItem<?>, IDrawerItem<?>> modelAdapter) {
        Intrinsics.checkParameterIsNotNull(modelAdapter, "<set-?>");
        this.mFooterAdapter = modelAdapter;
    }

    public final ExpandableExtension<IDrawerItem<?>> getMExpandableExtension$materialdrawer() {
        ExpandableExtension<IDrawerItem<?>> expandableExtension = this.mExpandableExtension;
        if (expandableExtension == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mExpandableExtension");
        }
        return expandableExtension;
    }

    public final void setMExpandableExtension$materialdrawer(ExpandableExtension<IDrawerItem<?>> expandableExtension) {
        Intrinsics.checkParameterIsNotNull(expandableExtension, "<set-?>");
        this.mExpandableExtension = expandableExtension;
    }

    public final SelectExtension<IDrawerItem<?>> getMSelectExtension$materialdrawer() {
        SelectExtension<IDrawerItem<?>> selectExtension = this.mSelectExtension;
        if (selectExtension == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
        }
        return selectExtension;
    }

    public final void setMSelectExtension$materialdrawer(SelectExtension<IDrawerItem<?>> selectExtension) {
        Intrinsics.checkParameterIsNotNull(selectExtension, "<set-?>");
        this.mSelectExtension = selectExtension;
    }

    public final FastAdapter<IDrawerItem<?>> getAdapter$materialdrawer() {
        if (this._adapter == null) {
            FastAdapter<IDrawerItem<?>> fastAdapterWith = FastAdapter.INSTANCE.with(Arrays.asList(this.mHeaderAdapter, this.mItemAdapter, this.mFooterAdapter));
            this._adapter = fastAdapterWith;
            if (fastAdapterWith == null) {
                Intrinsics.throwUninitializedPropertyAccessException("_adapter");
            }
            fastAdapterWith.setHasStableIds(this.mHasStableIds);
            initAdapter();
            SelectExtension<IDrawerItem<?>> selectExtension = this.mSelectExtension;
            if (selectExtension == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
            }
            selectExtension.setSelectable(true);
            SelectExtension<IDrawerItem<?>> selectExtension2 = this.mSelectExtension;
            if (selectExtension2 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
            }
            selectExtension2.setMultiSelect(false);
            SelectExtension<IDrawerItem<?>> selectExtension3 = this.mSelectExtension;
            if (selectExtension3 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
            }
            selectExtension3.setAllowDeselection(false);
        }
        FastAdapter<IDrawerItem<?>> fastAdapter = this._adapter;
        if (fastAdapter == null) {
            Intrinsics.throwUninitializedPropertyAccessException("_adapter");
        }
        return fastAdapter;
    }

    public final void setAdapter$materialdrawer(FastAdapter<IDrawerItem<?>> value) {
        Intrinsics.checkParameterIsNotNull(value, "value");
        this._adapter = value;
    }

    public final SelectExtension<IDrawerItem<?>> getSelectExtension$materialdrawer() {
        getAdapter$materialdrawer();
        SelectExtension<IDrawerItem<?>> selectExtension = this.mSelectExtension;
        if (selectExtension == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
        }
        return selectExtension;
    }

    public final IItemAdapter<IDrawerItem<?>, IDrawerItem<?>> getItemAdapter$materialdrawer() {
        return this.mItemAdapter;
    }

    public final IItemAdapter<IDrawerItem<?>, IDrawerItem<?>> getHeaderAdapter$materialdrawer() {
        return this.mHeaderAdapter;
    }

    public final IItemAdapter<IDrawerItem<?>, IDrawerItem<?>> getFooterAdapter$materialdrawer() {
        return this.mFooterAdapter;
    }

    public final RecyclerView.Adapter<?> getAdapterWrapper$materialdrawer() {
        return this.adapterWrapper;
    }

    public final void setAdapterWrapper$materialdrawer(RecyclerView.Adapter<?> adapter) {
        this.adapterWrapper = adapter;
    }

    /* JADX INFO: renamed from: getMItemAnimator$materialdrawer, reason: from getter */
    public final RecyclerView.ItemAnimator getMItemAnimator() {
        return this.mItemAnimator;
    }

    public final void setMItemAnimator$materialdrawer(RecyclerView.ItemAnimator itemAnimator) {
        Intrinsics.checkParameterIsNotNull(itemAnimator, "<set-?>");
        this.mItemAnimator = itemAnimator;
    }

    /* JADX INFO: renamed from: getMKeepStickyItemsVisible$materialdrawer, reason: from getter */
    public final boolean getMKeepStickyItemsVisible() {
        return this.mKeepStickyItemsVisible;
    }

    public final void setMKeepStickyItemsVisible$materialdrawer(boolean z) {
        this.mKeepStickyItemsVisible = z;
    }

    public final List<IDrawerItem<?>> getMStickyDrawerItems$materialdrawer() {
        return this.mStickyDrawerItems;
    }

    public final void setMStickyDrawerItems$materialdrawer(List<IDrawerItem<?>> list) {
        Intrinsics.checkParameterIsNotNull(list, "<set-?>");
        this.mStickyDrawerItems = list;
    }

    /* JADX INFO: renamed from: getMCloseOnClick$materialdrawer, reason: from getter */
    public final boolean getMCloseOnClick() {
        return this.mCloseOnClick;
    }

    public final void setMCloseOnClick$materialdrawer(boolean z) {
        this.mCloseOnClick = z;
    }

    /* JADX INFO: renamed from: getMDelayOnDrawerClose$materialdrawer, reason: from getter */
    public final int getMDelayOnDrawerClose() {
        return this.mDelayOnDrawerClose;
    }

    public final void setMDelayOnDrawerClose$materialdrawer(int i) {
        this.mDelayOnDrawerClose = i;
    }

    /* JADX INFO: renamed from: getMDelayDrawerClickEvent$materialdrawer, reason: from getter */
    public final int getMDelayDrawerClickEvent() {
        return this.mDelayDrawerClickEvent;
    }

    public final void setMDelayDrawerClickEvent$materialdrawer(int i) {
        this.mDelayDrawerClickEvent = i;
    }

    /* JADX INFO: renamed from: getMOnDrawerListener$materialdrawer, reason: from getter */
    public final Drawer.OnDrawerListener getMOnDrawerListener() {
        return this.mOnDrawerListener;
    }

    public final void setMOnDrawerListener$materialdrawer(Drawer.OnDrawerListener onDrawerListener) {
        this.mOnDrawerListener = onDrawerListener;
    }

    /* JADX INFO: renamed from: getMOnDrawerItemClickListener$materialdrawer, reason: from getter */
    public final Drawer.OnDrawerItemClickListener getMOnDrawerItemClickListener() {
        return this.mOnDrawerItemClickListener;
    }

    public final void setMOnDrawerItemClickListener$materialdrawer(Drawer.OnDrawerItemClickListener onDrawerItemClickListener) {
        this.mOnDrawerItemClickListener = onDrawerItemClickListener;
    }

    /* JADX INFO: renamed from: getMOnDrawerItemLongClickListener$materialdrawer, reason: from getter */
    public final Drawer.OnDrawerItemLongClickListener getMOnDrawerItemLongClickListener() {
        return this.mOnDrawerItemLongClickListener;
    }

    public final void setMOnDrawerItemLongClickListener$materialdrawer(Drawer.OnDrawerItemLongClickListener onDrawerItemLongClickListener) {
        this.mOnDrawerItemLongClickListener = onDrawerItemLongClickListener;
    }

    /* JADX INFO: renamed from: getMOnDrawerNavigationListener$materialdrawer, reason: from getter */
    public final Drawer.OnDrawerNavigationListener getMOnDrawerNavigationListener() {
        return this.mOnDrawerNavigationListener;
    }

    public final void setMOnDrawerNavigationListener$materialdrawer(Drawer.OnDrawerNavigationListener onDrawerNavigationListener) {
        this.mOnDrawerNavigationListener = onDrawerNavigationListener;
    }

    /* JADX INFO: renamed from: getMShowDrawerOnFirstLaunch$materialdrawer, reason: from getter */
    public final boolean getMShowDrawerOnFirstLaunch() {
        return this.mShowDrawerOnFirstLaunch;
    }

    public final void setMShowDrawerOnFirstLaunch$materialdrawer(boolean z) {
        this.mShowDrawerOnFirstLaunch = z;
    }

    /* JADX INFO: renamed from: getMShowDrawerUntilDraggedOpened$materialdrawer, reason: from getter */
    public final boolean getMShowDrawerUntilDraggedOpened() {
        return this.mShowDrawerUntilDraggedOpened;
    }

    public final void setMShowDrawerUntilDraggedOpened$materialdrawer(boolean z) {
        this.mShowDrawerUntilDraggedOpened = z;
    }

    /* JADX INFO: renamed from: getMGenerateMiniDrawer$materialdrawer, reason: from getter */
    public final boolean getMGenerateMiniDrawer() {
        return this.mGenerateMiniDrawer;
    }

    public final void setMGenerateMiniDrawer$materialdrawer(boolean z) {
        this.mGenerateMiniDrawer = z;
    }

    /* JADX INFO: renamed from: getMMiniDrawer$materialdrawer, reason: from getter */
    public final MiniDrawer getMMiniDrawer() {
        return this.mMiniDrawer;
    }

    public final void setMMiniDrawer$materialdrawer(MiniDrawer miniDrawer) {
        this.mMiniDrawer = miniDrawer;
    }

    /* JADX INFO: renamed from: getMSavedInstance$materialdrawer, reason: from getter */
    public final Bundle getMSavedInstance() {
        return this.mSavedInstance;
    }

    public final void setMSavedInstance$materialdrawer(Bundle bundle) {
        this.mSavedInstance = bundle;
    }

    /* JADX INFO: renamed from: getMSharedPreferences$materialdrawer, reason: from getter */
    public final SharedPreferences getMSharedPreferences() {
        return this.mSharedPreferences;
    }

    public final void setMSharedPreferences$materialdrawer(SharedPreferences sharedPreferences) {
        this.mSharedPreferences = sharedPreferences;
    }

    public DrawerBuilder() {
        this.mCurrentStickyFooterSelection = -1;
        this.idDistributor = new DefaultIdDistributorImpl();
        this.mTranslucentStatusBar = true;
        this.mSliderBackgroundColorRes = -1;
        this.mSliderBackgroundDrawableRes = -1;
        this.mDrawerWidth = -1;
        this.mDrawerGravity = GravityCompat.START;
        this.mActionBarDrawerToggleEnabled = true;
        this.mHeaderDivider = true;
        this.mHeaderPadding = true;
        this.mStickyHeaderShadow = true;
        this.mFooterDivider = true;
        this.mStickyFooterShadow = true;
        this.mHeaderAdapter = new ItemAdapter();
        this.mItemAdapter = new ItemAdapter();
        this.mFooterAdapter = new ItemAdapter();
        this.mItemAnimator = new DefaultItemAnimator();
        this.mStickyDrawerItems = new ArrayList();
        this.mCloseOnClick = true;
        this.mDelayOnDrawerClose = 50;
        getAdapter$materialdrawer();
    }

    public DrawerBuilder(Activity activity) {
        Intrinsics.checkParameterIsNotNull(activity, "activity");
        this.mCurrentStickyFooterSelection = -1;
        this.idDistributor = new DefaultIdDistributorImpl();
        this.mTranslucentStatusBar = true;
        this.mSliderBackgroundColorRes = -1;
        this.mSliderBackgroundDrawableRes = -1;
        this.mDrawerWidth = -1;
        this.mDrawerGravity = GravityCompat.START;
        this.mActionBarDrawerToggleEnabled = true;
        this.mHeaderDivider = true;
        this.mHeaderPadding = true;
        this.mStickyHeaderShadow = true;
        this.mFooterDivider = true;
        this.mStickyFooterShadow = true;
        this.mHeaderAdapter = new ItemAdapter();
        this.mItemAdapter = new ItemAdapter();
        this.mFooterAdapter = new ItemAdapter();
        this.mItemAnimator = new DefaultItemAnimator();
        this.mStickyDrawerItems = new ArrayList();
        this.mCloseOnClick = true;
        this.mDelayOnDrawerClose = 50;
        View viewFindViewById = activity.findViewById(android.R.id.content);
        Intrinsics.checkExpressionValueIsNotNull(viewFindViewById, "activity.findViewById<Vi…up>(android.R.id.content)");
        this.mRootView = (ViewGroup) viewFindViewById;
        this.mActivity = activity;
        this.mLayoutManager = new LinearLayoutManager(this.mActivity);
        getAdapter$materialdrawer();
    }

    public final DrawerBuilder withActivity(Activity activity) {
        Intrinsics.checkParameterIsNotNull(activity, "activity");
        View viewFindViewById = activity.findViewById(android.R.id.content);
        Intrinsics.checkExpressionValueIsNotNull(viewFindViewById, "activity.findViewById<Vi…up>(android.R.id.content)");
        this.mRootView = (ViewGroup) viewFindViewById;
        this.mActivity = activity;
        this.mLayoutManager = new LinearLayoutManager(this.mActivity);
        return this;
    }

    public final DrawerBuilder withRootView(ViewGroup rootView) {
        Intrinsics.checkParameterIsNotNull(rootView, "rootView");
        this.mRootView = rootView;
        withTranslucentStatusBar(false);
        return this;
    }

    public final DrawerBuilder withRootView(int rootViewRes) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        View viewFindViewById = activity.findViewById(rootViewRes);
        Intrinsics.checkExpressionValueIsNotNull(viewFindViewById, "mActivity.findViewById<ViewGroup>(rootViewRes)");
        return withRootView((ViewGroup) viewFindViewById);
    }

    public final DrawerBuilder withTranslucentStatusBar(boolean translucentStatusBar) {
        this.mTranslucentStatusBar = translucentStatusBar;
        return this;
    }

    public final DrawerBuilder withDisplayBelowStatusBar(boolean displayBelowStatusBar) {
        this.mDisplayBelowStatusBar = Boolean.valueOf(displayBelowStatusBar);
        return this;
    }

    public final DrawerBuilder withInnerShadow(boolean innerShadow) {
        this.mInnerShadow = innerShadow;
        return this;
    }

    public final DrawerBuilder withToolbar(Toolbar toolbar) {
        Intrinsics.checkParameterIsNotNull(toolbar, "toolbar");
        this.mToolbar = toolbar;
        return this;
    }

    public final DrawerBuilder withTranslucentNavigationBar(boolean translucentNavigationBar) {
        this.mTranslucentNavigationBar = translucentNavigationBar;
        if (!translucentNavigationBar) {
            this.mTranslucentNavigationBarProgrammatically = false;
        }
        return this;
    }

    public final DrawerBuilder withTranslucentNavigationBarProgrammatically(boolean translucentNavigationBarProgrammatically) {
        this.mTranslucentNavigationBarProgrammatically = translucentNavigationBarProgrammatically;
        if (translucentNavigationBarProgrammatically) {
            this.mTranslucentNavigationBar = true;
        }
        return this;
    }

    public final DrawerBuilder withFullscreen(boolean fullscreen) {
        this.mFullscreen = fullscreen;
        if (fullscreen) {
            withTranslucentStatusBar(true);
            withTranslucentNavigationBar(false);
        }
        return this;
    }

    public final DrawerBuilder withSystemUIHidden(boolean systemUIHidden) {
        this.mSystemUIHidden = systemUIHidden;
        if (systemUIHidden) {
            withFullscreen(systemUIHidden);
        }
        return this;
    }

    public final DrawerBuilder withCustomView(View customView) {
        Intrinsics.checkParameterIsNotNull(customView, "customView");
        this.mCustomView = customView;
        return this;
    }

    public final DrawerBuilder withDrawerLayout(DrawerLayout drawerLayout) {
        Intrinsics.checkParameterIsNotNull(drawerLayout, "drawerLayout");
        this.mDrawerLayout = drawerLayout;
        return this;
    }

    public final DrawerBuilder withDrawerLayout(int resLayout) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        if (resLayout != -1) {
            LayoutInflater layoutInflater = activity.getLayoutInflater();
            ViewGroup viewGroup = this.mRootView;
            if (viewGroup == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRootView");
            }
            View viewInflate = layoutInflater.inflate(resLayout, viewGroup, false);
            if (viewInflate == null) {
                throw new TypeCastException("null cannot be cast to non-null type androidx.drawerlayout.widget.DrawerLayout");
            }
            this.mDrawerLayout = (DrawerLayout) viewInflate;
            return this;
        }
        LayoutInflater layoutInflater2 = activity.getLayoutInflater();
        int i = R.layout.material_drawer;
        ViewGroup viewGroup2 = this.mRootView;
        if (viewGroup2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRootView");
        }
        View viewInflate2 = layoutInflater2.inflate(i, viewGroup2, false);
        if (viewInflate2 == null) {
            throw new TypeCastException("null cannot be cast to non-null type androidx.drawerlayout.widget.DrawerLayout");
        }
        this.mDrawerLayout = (DrawerLayout) viewInflate2;
        return this;
    }

    public final DrawerBuilder withSliderBackgroundColor(int sliderBackgroundColor) {
        this.mSliderBackgroundColor = sliderBackgroundColor;
        return this;
    }

    public final DrawerBuilder withSliderBackgroundColorRes(int sliderBackgroundColorRes) {
        this.mSliderBackgroundColorRes = sliderBackgroundColorRes;
        return this;
    }

    public final DrawerBuilder withSliderBackgroundDrawable(Drawable sliderBackgroundDrawable) {
        Intrinsics.checkParameterIsNotNull(sliderBackgroundDrawable, "sliderBackgroundDrawable");
        this.mSliderBackgroundDrawable = sliderBackgroundDrawable;
        return this;
    }

    public final DrawerBuilder withSliderBackgroundDrawableRes(int sliderBackgroundDrawableRes) {
        this.mSliderBackgroundDrawableRes = sliderBackgroundDrawableRes;
        return this;
    }

    public final DrawerBuilder withDrawerWidthPx(int drawerWidthPx) {
        this.mDrawerWidth = drawerWidthPx;
        return this;
    }

    public final DrawerBuilder withDrawerWidthDp(int drawerWidthDp) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        this.mDrawerWidth = (int) UIUtils.convertDpToPixel(drawerWidthDp, activity);
        return this;
    }

    public final DrawerBuilder withDrawerWidthRes(int drawerWidthRes) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        this.mDrawerWidth = activity.getResources().getDimensionPixelSize(drawerWidthRes);
        return this;
    }

    public final DrawerBuilder withDrawerGravity(int gravity) {
        this.mDrawerGravity = gravity;
        return this;
    }

    public static /* synthetic */ DrawerBuilder withAccountHeader$default(DrawerBuilder drawerBuilder, AccountHeader accountHeader, boolean z, int i, Object obj) {
        if (obj != null) {
            throw new UnsupportedOperationException("Super calls with default arguments not supported in this target, function: withAccountHeader");
        }
        if ((i & 2) != 0) {
            z = false;
        }
        return drawerBuilder.withAccountHeader(accountHeader, z);
    }

    public final DrawerBuilder withAccountHeader(AccountHeader accountHeader, boolean accountHeaderSticky) {
        Intrinsics.checkParameterIsNotNull(accountHeader, "accountHeader");
        this.mAccountHeader = accountHeader;
        this.mAccountHeaderSticky = accountHeaderSticky;
        return this;
    }

    public final DrawerBuilder withActionBarDrawerToggleAnimated(boolean actionBarDrawerToggleAnimated) {
        this.mAnimateActionBarDrawerToggle = actionBarDrawerToggleAnimated;
        return this;
    }

    public final DrawerBuilder withActionBarDrawerToggle(boolean actionBarDrawerToggleEnabled) {
        this.mActionBarDrawerToggleEnabled = actionBarDrawerToggleEnabled;
        return this;
    }

    public final DrawerBuilder withActionBarDrawerToggle(ActionBarDrawerToggle actionBarDrawerToggle) {
        Intrinsics.checkParameterIsNotNull(actionBarDrawerToggle, "actionBarDrawerToggle");
        this.mActionBarDrawerToggleEnabled = true;
        this.mActionBarDrawerToggle = actionBarDrawerToggle;
        return this;
    }

    public final DrawerBuilder withScrollToTopAfterClick(boolean scrollToTopAfterClick) {
        this.mScrollToTopAfterClick = scrollToTopAfterClick;
        return this;
    }

    public final DrawerBuilder withHeader(View headerView) {
        Intrinsics.checkParameterIsNotNull(headerView, "headerView");
        this.mHeaderView = headerView;
        return this;
    }

    public final DrawerBuilder withHeader(int headerViewRes) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        if (headerViewRes != -1) {
            this.mHeaderView = activity.getLayoutInflater().inflate(headerViewRes, (ViewGroup) null, false);
        }
        return this;
    }

    public final DrawerBuilder withHeaderDivider(boolean headerDivider) {
        this.mHeaderDivider = headerDivider;
        return this;
    }

    public final DrawerBuilder withHeaderPadding(boolean headerPadding) {
        this.mHeaderPadding = headerPadding;
        return this;
    }

    public final DrawerBuilder withHeaderHeight(DimenHolder headerHeight) {
        Intrinsics.checkParameterIsNotNull(headerHeight, "headerHeight");
        this.mHeiderHeight = headerHeight;
        return this;
    }

    public final DrawerBuilder withStickyHeader(View stickyHeader) {
        Intrinsics.checkParameterIsNotNull(stickyHeader, "stickyHeader");
        this.mStickyHeaderView = stickyHeader;
        return this;
    }

    public final DrawerBuilder withStickyHeader(int stickyHeaderRes) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        if (stickyHeaderRes != -1) {
            this.mStickyHeaderView = activity.getLayoutInflater().inflate(stickyHeaderRes, (ViewGroup) null, false);
        }
        return this;
    }

    public final DrawerBuilder withStickyHeaderShadow(boolean stickyHeaderShadow) {
        this.mStickyHeaderShadow = stickyHeaderShadow;
        return this;
    }

    public final DrawerBuilder withFooter(View footerView) {
        Intrinsics.checkParameterIsNotNull(footerView, "footerView");
        this.mFooterView = footerView;
        return this;
    }

    public final DrawerBuilder withFooter(int footerViewRes) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        if (footerViewRes != -1) {
            this.mFooterView = activity.getLayoutInflater().inflate(footerViewRes, (ViewGroup) null, false);
        }
        return this;
    }

    public final DrawerBuilder withFooterClickable(boolean footerClickable) {
        this.mFooterClickable = footerClickable;
        return this;
    }

    public final DrawerBuilder withFooterDivider(boolean footerDivider) {
        this.mFooterDivider = footerDivider;
        return this;
    }

    public final DrawerBuilder withStickyFooter(ViewGroup stickyFooter) {
        Intrinsics.checkParameterIsNotNull(stickyFooter, "stickyFooter");
        this.mStickyFooterView = stickyFooter;
        return this;
    }

    public final DrawerBuilder withStickyFooter(int stickyFooterRes) {
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        if (stickyFooterRes == -1) {
            return this;
        }
        View viewInflate = activity.getLayoutInflater().inflate(stickyFooterRes, (ViewGroup) null, false);
        if (viewInflate == null) {
            throw new TypeCastException("null cannot be cast to non-null type android.view.ViewGroup");
        }
        this.mStickyFooterView = (ViewGroup) viewInflate;
        return this;
    }

    public final DrawerBuilder withStickyFooterDivider(boolean stickyFooterDivider) {
        this.mStickyFooterDivider = stickyFooterDivider;
        return this;
    }

    public final DrawerBuilder withStickyFooterShadow(boolean stickyFooterShadow) {
        this.mStickyFooterShadow = stickyFooterShadow;
        return this;
    }

    public final DrawerBuilder withFireOnInitialOnClick(boolean fireOnInitialOnClick) {
        this.mFireInitialOnClick = fireOnInitialOnClick;
        return this;
    }

    public final DrawerBuilder withMultiSelect(boolean multiSelect) {
        this.mMultiSelect = multiSelect;
        return this;
    }

    public final DrawerBuilder withSelectedItemByPosition(int selectedItemPosition) {
        this.mSelectedItemPosition = selectedItemPosition;
        return this;
    }

    public final DrawerBuilder withSelectedItem(long selectedItemIdentifier) {
        this.mSelectedItemIdentifier = selectedItemIdentifier;
        return this;
    }

    public final DrawerBuilder withRecyclerView(RecyclerView recyclerView) {
        Intrinsics.checkParameterIsNotNull(recyclerView, "recyclerView");
        this.mRecyclerView = recyclerView;
        return this;
    }

    public final DrawerBuilder withHasStableIds(boolean hasStableIds) {
        this.mHasStableIds = hasStableIds;
        if (getAdapter$materialdrawer() != null) {
            getAdapter$materialdrawer().setHasStableIds(hasStableIds);
        }
        return this;
    }

    public final DrawerBuilder withAdapter(FastAdapter<IDrawerItem<?>> adaptr) {
        Intrinsics.checkParameterIsNotNull(adaptr, "adaptr");
        setAdapter$materialdrawer(adaptr);
        IAdapterExtension orCreateExtension = getAdapter$materialdrawer().getOrCreateExtension(SelectExtension.class);
        if (orCreateExtension == null) {
            Intrinsics.throwNpe();
        }
        this.mSelectExtension = (SelectExtension) orCreateExtension;
        getAdapter$materialdrawer().addAdapter(0, this.mHeaderAdapter);
        getAdapter$materialdrawer().addAdapter(1, this.mItemAdapter);
        getAdapter$materialdrawer().addAdapter(2, this.mFooterAdapter);
        initAdapter();
        return this;
    }

    private final void initAdapter() {
        ExtensionsFactories.INSTANCE.register(new SelectExtensionFactory());
        ExtensionsFactories.INSTANCE.register(new ExpandableExtensionFactory());
        IAdapterExtension orCreateExtension = getAdapter$materialdrawer().getOrCreateExtension(SelectExtension.class);
        if (orCreateExtension == null) {
            Intrinsics.throwNpe();
        }
        this.mSelectExtension = (SelectExtension) orCreateExtension;
        IAdapterExtension orCreateExtension2 = getAdapter$materialdrawer().getOrCreateExtension(ExpandableExtension.class);
        if (orCreateExtension2 == null) {
            Intrinsics.throwNpe();
        }
        this.mExpandableExtension = (ExpandableExtension) orCreateExtension2;
    }

    /* JADX INFO: renamed from: com.mikepenz.materialdrawer.DrawerBuilder$withAdapterWrapper$1, reason: invalid class name and case insensitive filesystem */
    /* JADX INFO: compiled from: DrawerBuilder.kt */
    @Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
    final /* synthetic */ class C00751 extends MutablePropertyReference0 {
        C00751(DrawerBuilder drawerBuilder) {
            super(drawerBuilder);
        }

        @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
        public String getName() {
            return "_adapter";
        }

        @Override // kotlin.jvm.internal.CallableReference
        public KDeclarationContainer getOwner() {
            return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
        }

        @Override // kotlin.jvm.internal.CallableReference
        public String getSignature() {
            return "get_adapter$materialdrawer()Lcom/mikepenz/fastadapter/FastAdapter;";
        }

        @Override // kotlin.reflect.KProperty0
        public Object get() {
            return ((DrawerBuilder) this.receiver).get_adapter$materialdrawer();
        }

        @Override // kotlin.reflect.KMutableProperty0
        public void set(Object obj) {
            ((DrawerBuilder) this.receiver).set_adapter$materialdrawer((FastAdapter) obj);
        }
    }

    public final DrawerBuilder withAdapterWrapper(RecyclerView.Adapter<?> adapterWrapper) {
        Intrinsics.checkParameterIsNotNull(adapterWrapper, "adapterWrapper");
        if (this._adapter == null) {
            throw new RuntimeException("this adapter has to be set in conjunction to a normal adapter which is used inside this wrapper adapter");
        }
        this.adapterWrapper = adapterWrapper;
        return this;
    }

    public final DrawerBuilder withItemAnimator(RecyclerView.ItemAnimator itemAnimator) {
        Intrinsics.checkParameterIsNotNull(itemAnimator, "itemAnimator");
        this.mItemAnimator = itemAnimator;
        return this;
    }

    public final DrawerBuilder withDrawerItems(List<? extends IDrawerItem<?>> drawerItems) {
        Intrinsics.checkParameterIsNotNull(drawerItems, "drawerItems");
        getItemAdapter$materialdrawer().set(drawerItems);
        return this;
    }

    public final DrawerBuilder addDrawerItems(IDrawerItem<?>... drawerItems) {
        Intrinsics.checkParameterIsNotNull(drawerItems, "drawerItems");
        getItemAdapter$materialdrawer().add((IDrawerItem<?>[]) Arrays.copyOf(drawerItems, drawerItems.length));
        return this;
    }

    public final DrawerBuilder withKeepStickyItemsVisible(boolean keepStickyItemsVisible) {
        this.mKeepStickyItemsVisible = keepStickyItemsVisible;
        return this;
    }

    public final DrawerBuilder withStickyDrawerItems(List<IDrawerItem<?>> stickyDrawerItems) {
        Intrinsics.checkParameterIsNotNull(stickyDrawerItems, "stickyDrawerItems");
        this.mStickyDrawerItems = stickyDrawerItems;
        return this;
    }

    public final DrawerBuilder addStickyDrawerItems(IDrawerItem<?>... stickyDrawerItems) {
        Intrinsics.checkParameterIsNotNull(stickyDrawerItems, "stickyDrawerItems");
        Collections.addAll(this.mStickyDrawerItems, (IDrawerItem[]) Arrays.copyOf(stickyDrawerItems, stickyDrawerItems.length));
        return this;
    }

    public final DrawerBuilder inflateMenu(int menuRes) {
        SupportMenuInflater supportMenuInflater = new SupportMenuInflater(this.mActivity);
        MenuBuilder menuBuilder = new MenuBuilder(this.mActivity);
        supportMenuInflater.inflate(menuRes, menuBuilder);
        addMenuItems(menuBuilder, false);
        return this;
    }

    /* JADX WARN: Multi-variable type inference failed */
    private final void addMenuItems(Menu mMenu, boolean subMenu) {
        int groupId = R.id.material_drawer_menu_default_group;
        int size = mMenu.size();
        for (int i = 0; i < size; i++) {
            MenuItem mMenuItem = mMenu.getItem(i);
            if (!subMenu) {
                Intrinsics.checkExpressionValueIsNotNull(mMenuItem, "mMenuItem");
                if (mMenuItem.getGroupId() != groupId && mMenuItem.getGroupId() != 0) {
                    groupId = mMenuItem.getGroupId();
                    getItemAdapter$materialdrawer().add(new DividerDrawerItem());
                }
            }
            if (mMenuItem.hasSubMenu()) {
                PrimaryDrawerItem primaryDrawerItem = new PrimaryDrawerItem();
                Intrinsics.checkExpressionValueIsNotNull(mMenuItem, "mMenuItem");
                getItemAdapter$materialdrawer().add((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) primaryDrawerItem.withName(mMenuItem.getTitle().toString())).withIcon(mMenuItem.getIcon())).withIdentifier(mMenuItem.getItemId())).withEnabled(mMenuItem.isEnabled())).withSelectable(false));
                SubMenu subMenu2 = mMenuItem.getSubMenu();
                Intrinsics.checkExpressionValueIsNotNull(subMenu2, "mMenuItem.subMenu");
                addMenuItems(subMenu2, true);
            } else {
                Intrinsics.checkExpressionValueIsNotNull(mMenuItem, "mMenuItem");
                if (mMenuItem.getGroupId() != 0 || subMenu) {
                    getItemAdapter$materialdrawer().add((IDrawerItem) ((SecondaryDrawerItem) ((SecondaryDrawerItem) ((SecondaryDrawerItem) new SecondaryDrawerItem().withName(mMenuItem.getTitle().toString())).withIcon(mMenuItem.getIcon())).withIdentifier(mMenuItem.getItemId())).withEnabled(mMenuItem.isEnabled()));
                } else {
                    getItemAdapter$materialdrawer().add((IDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) ((PrimaryDrawerItem) new PrimaryDrawerItem().withName(mMenuItem.getTitle().toString())).withIcon(mMenuItem.getIcon())).withIdentifier(mMenuItem.getItemId())).withEnabled(mMenuItem.isEnabled()));
                }
            }
        }
    }

    public final DrawerBuilder withCloseOnClick(boolean closeOnClick) {
        this.mCloseOnClick = closeOnClick;
        return this;
    }

    public final DrawerBuilder withDelayOnDrawerClose(int delayOnDrawerClose) {
        this.mDelayOnDrawerClose = delayOnDrawerClose;
        return this;
    }

    public final DrawerBuilder withDelayDrawerClickEvent(int delayDrawerClickEvent) {
        this.mDelayDrawerClickEvent = delayDrawerClickEvent;
        return this;
    }

    public final DrawerBuilder withOnDrawerListener(Drawer.OnDrawerListener onDrawerListener) {
        Intrinsics.checkParameterIsNotNull(onDrawerListener, "onDrawerListener");
        this.mOnDrawerListener = onDrawerListener;
        return this;
    }

    public final DrawerBuilder withOnDrawerItemClickListener(Drawer.OnDrawerItemClickListener onDrawerItemClickListener) {
        Intrinsics.checkParameterIsNotNull(onDrawerItemClickListener, "onDrawerItemClickListener");
        this.mOnDrawerItemClickListener = onDrawerItemClickListener;
        return this;
    }

    public final DrawerBuilder withOnDrawerItemLongClickListener(Drawer.OnDrawerItemLongClickListener onDrawerItemLongClickListener) {
        Intrinsics.checkParameterIsNotNull(onDrawerItemLongClickListener, "onDrawerItemLongClickListener");
        this.mOnDrawerItemLongClickListener = onDrawerItemLongClickListener;
        return this;
    }

    public final DrawerBuilder withOnDrawerNavigationListener(Drawer.OnDrawerNavigationListener onDrawerNavigationListener) {
        Intrinsics.checkParameterIsNotNull(onDrawerNavigationListener, "onDrawerNavigationListener");
        this.mOnDrawerNavigationListener = onDrawerNavigationListener;
        return this;
    }

    public final DrawerBuilder withShowDrawerOnFirstLaunch(boolean showDrawerOnFirstLaunch) {
        this.mShowDrawerOnFirstLaunch = showDrawerOnFirstLaunch;
        return this;
    }

    public final DrawerBuilder withShowDrawerUntilDraggedOpened(boolean showDrawerUntilDraggedOpened) {
        this.mShowDrawerUntilDraggedOpened = showDrawerUntilDraggedOpened;
        return this;
    }

    public final DrawerBuilder withGenerateMiniDrawer(boolean generateMiniDrawer) {
        this.mGenerateMiniDrawer = generateMiniDrawer;
        return this;
    }

    public final DrawerBuilder withSavedInstance(Bundle savedInstance) {
        this.mSavedInstance = savedInstance;
        return this;
    }

    public final DrawerBuilder withSharedPreferences(SharedPreferences sharedPreferences) {
        Intrinsics.checkParameterIsNotNull(sharedPreferences, "sharedPreferences");
        this.mSharedPreferences = sharedPreferences;
        return this;
    }

    private final void handleShowOnLaunch() {
        Activity activity = this.mActivity;
        if (activity != null) {
            if (this.mShowDrawerOnFirstLaunch || this.mShowDrawerUntilDraggedOpened) {
                final SharedPreferences defaultSharedPreferences = this.mSharedPreferences;
                if (defaultSharedPreferences == null) {
                    defaultSharedPreferences = PreferenceManager.getDefaultSharedPreferences(activity);
                }
                if (defaultSharedPreferences != null) {
                    if (this.mShowDrawerOnFirstLaunch && !defaultSharedPreferences.getBoolean(Drawer.PREF_USER_LEARNED_DRAWER, false)) {
                        DrawerLayout drawerLayout = this.mDrawerLayout;
                        if (drawerLayout == null) {
                            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
                        }
                        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = this.mSliderLayout;
                        if (scrimInsetsRelativeLayout == null) {
                            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
                        }
                        drawerLayout.openDrawer(scrimInsetsRelativeLayout);
                        SharedPreferences.Editor editorEdit = defaultSharedPreferences.edit();
                        editorEdit.putBoolean(Drawer.PREF_USER_LEARNED_DRAWER, true);
                        editorEdit.apply();
                        return;
                    }
                    if (!this.mShowDrawerUntilDraggedOpened || defaultSharedPreferences.getBoolean(Drawer.PREF_USER_OPENED_DRAWER_BY_DRAGGING, false)) {
                        return;
                    }
                    DrawerLayout drawerLayout2 = this.mDrawerLayout;
                    if (drawerLayout2 == null) {
                        Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
                    }
                    ScrimInsetsRelativeLayout scrimInsetsRelativeLayout2 = this.mSliderLayout;
                    if (scrimInsetsRelativeLayout2 == null) {
                        Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
                    }
                    drawerLayout2.openDrawer(scrimInsetsRelativeLayout2);
                    DrawerLayout drawerLayout3 = this.mDrawerLayout;
                    if (drawerLayout3 == null) {
                        Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
                    }
                    drawerLayout3.addDrawerListener(new DrawerLayout.SimpleDrawerListener() { // from class: com.mikepenz.materialdrawer.DrawerBuilder$handleShowOnLaunch$$inlined$let$lambda$1
                        private boolean hasBeenDragged;

                        public final boolean getHasBeenDragged() {
                            return this.hasBeenDragged;
                        }

                        public final void setHasBeenDragged(boolean z) {
                            this.hasBeenDragged = z;
                        }

                        @Override // androidx.drawerlayout.widget.DrawerLayout.SimpleDrawerListener, androidx.drawerlayout.widget.DrawerLayout.DrawerListener
                        public void onDrawerStateChanged(int i) {
                            if (i == 1) {
                                this.hasBeenDragged = true;
                                return;
                            }
                            if (i == 0) {
                                if (this.hasBeenDragged && this.getMDrawerLayout$materialdrawer().isDrawerOpen(this.getMDrawerGravity())) {
                                    SharedPreferences.Editor editorEdit2 = defaultSharedPreferences.edit();
                                    editorEdit2.putBoolean(Drawer.PREF_USER_OPENED_DRAWER_BY_DRAGGING, true);
                                    editorEdit2.apply();
                                    return;
                                }
                                this.hasBeenDragged = false;
                            }
                        }
                    });
                }
            }
        }
    }

    public Drawer build() {
        if (this.mUsed) {
            throw new RuntimeException("you must not reuse a DrawerBuilder builder");
        }
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        this.mUsed = true;
        if (this.mDrawerLayout == null) {
            withDrawerLayout(-1);
        }
        MaterializeBuilder materializeBuilderWithActivity = new MaterializeBuilder().withActivity(activity);
        ViewGroup viewGroup = this.mRootView;
        if (viewGroup == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRootView");
        }
        MaterializeBuilder materializeBuilderWithTranslucentNavigationBarProgrammatically = materializeBuilderWithActivity.withRootView(viewGroup).withFullscreen(this.mFullscreen).withSystemUIHidden(this.mSystemUIHidden).withUseScrimInsetsLayout(false).withTransparentStatusBar(this.mTranslucentStatusBar).withTranslucentNavigationBarProgrammatically(this.mTranslucentNavigationBarProgrammatically);
        DrawerLayout drawerLayout = this.mDrawerLayout;
        if (drawerLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        Materialize materializeBuild = materializeBuilderWithTranslucentNavigationBarProgrammatically.withContainer(drawerLayout).build();
        Intrinsics.checkExpressionValueIsNotNull(materializeBuild, "MaterializeBuilder()\n   …\n                .build()");
        this.mMaterialize = materializeBuild;
        handleDrawerNavigation$materialdrawer(activity, false);
        Drawer drawerBuildView = buildView();
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = this.mSliderLayout;
        if (scrimInsetsRelativeLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        scrimInsetsRelativeLayout.setId(R.id.material_drawer_slider_layout);
        DrawerLayout drawerLayout2 = this.mDrawerLayout;
        if (drawerLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout2 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        drawerLayout2.addView(scrimInsetsRelativeLayout2, 1);
        return drawerBuildView;
    }

    /* JADX INFO: renamed from: com.mikepenz.materialdrawer.DrawerBuilder$build$1, reason: invalid class name */
    /* JADX INFO: compiled from: DrawerBuilder.kt */
    @Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
    final /* synthetic */ class AnonymousClass1 extends MutablePropertyReference0 {
        AnonymousClass1(DrawerBuilder drawerBuilder) {
            super(drawerBuilder);
        }

        @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
        public String getName() {
            return "mDrawerLayout";
        }

        @Override // kotlin.jvm.internal.CallableReference
        public KDeclarationContainer getOwner() {
            return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
        }

        @Override // kotlin.jvm.internal.CallableReference
        public String getSignature() {
            return "getMDrawerLayout$materialdrawer()Landroidx/drawerlayout/widget/DrawerLayout;";
        }

        @Override // kotlin.reflect.KProperty0
        public Object get() {
            return ((DrawerBuilder) this.receiver).getMDrawerLayout$materialdrawer();
        }

        @Override // kotlin.reflect.KMutableProperty0
        public void set(Object obj) {
            ((DrawerBuilder) this.receiver).setMDrawerLayout$materialdrawer((DrawerLayout) obj);
        }
    }

    public Drawer buildForFragment() {
        if (this.mUsed) {
            throw new RuntimeException("you must not reuse a DrawerBuilder builder");
        }
        if (this.mRootView == null) {
            throw new RuntimeException("please pass the view which should host the DrawerLayout");
        }
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        this.mUsed = true;
        if (this.mDrawerLayout == null) {
            withDrawerLayout(-1);
        }
        ViewGroup viewGroup = this.mRootView;
        if (viewGroup == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRootView");
        }
        View originalContentView = viewGroup.getChildAt(0);
        Intrinsics.checkExpressionValueIsNotNull(originalContentView, "originalContentView");
        if (originalContentView.getId() != R.id.materialize_root) {
            ViewGroup viewGroup2 = this.mRootView;
            if (viewGroup2 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRootView");
            }
            viewGroup2.removeView(originalContentView);
        } else {
            ViewGroup viewGroup3 = this.mRootView;
            if (viewGroup3 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRootView");
            }
            viewGroup3.removeAllViews();
        }
        FrameLayout.LayoutParams layoutParams = new FrameLayout.LayoutParams(-1, -1);
        ViewGroup viewGroup4 = this.mRootView;
        if (viewGroup4 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRootView");
        }
        DrawerLayout drawerLayout = this.mDrawerLayout;
        if (drawerLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        viewGroup4.addView(drawerLayout, layoutParams);
        DrawerLayout drawerLayout2 = this.mDrawerLayout;
        if (drawerLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        drawerLayout2.setId(R.id.materialize_root);
        handleDrawerNavigation$materialdrawer(activity, false);
        Drawer drawerBuildView = buildView();
        DrawerLayout drawerLayout3 = this.mDrawerLayout;
        if (drawerLayout3 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        drawerLayout3.addView(originalContentView, 0);
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = this.mSliderLayout;
        if (scrimInsetsRelativeLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        scrimInsetsRelativeLayout.setId(R.id.material_drawer_slider_layout);
        DrawerLayout drawerLayout4 = this.mDrawerLayout;
        if (drawerLayout4 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout2 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        drawerLayout4.addView(scrimInsetsRelativeLayout2, 1);
        return drawerBuildView;
    }

    /* JADX INFO: renamed from: com.mikepenz.materialdrawer.DrawerBuilder$buildForFragment$1, reason: invalid class name and case insensitive filesystem */
    /* JADX INFO: compiled from: DrawerBuilder.kt */
    @Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
    final /* synthetic */ class C00711 extends MutablePropertyReference0 {
        C00711(DrawerBuilder drawerBuilder) {
            super(drawerBuilder);
        }

        @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
        public String getName() {
            return "mRootView";
        }

        @Override // kotlin.jvm.internal.CallableReference
        public KDeclarationContainer getOwner() {
            return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
        }

        @Override // kotlin.jvm.internal.CallableReference
        public String getSignature() {
            return "getMRootView$materialdrawer()Landroid/view/ViewGroup;";
        }

        @Override // kotlin.reflect.KProperty0
        public Object get() {
            return ((DrawerBuilder) this.receiver).getMRootView$materialdrawer();
        }

        @Override // kotlin.reflect.KMutableProperty0
        public void set(Object obj) {
            ((DrawerBuilder) this.receiver).setMRootView$materialdrawer((ViewGroup) obj);
        }
    }

    /* JADX INFO: renamed from: com.mikepenz.materialdrawer.DrawerBuilder$buildForFragment$2, reason: invalid class name */
    /* JADX INFO: compiled from: DrawerBuilder.kt */
    @Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
    final /* synthetic */ class AnonymousClass2 extends MutablePropertyReference0 {
        AnonymousClass2(DrawerBuilder drawerBuilder) {
            super(drawerBuilder);
        }

        @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
        public String getName() {
            return "mDrawerLayout";
        }

        @Override // kotlin.jvm.internal.CallableReference
        public KDeclarationContainer getOwner() {
            return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
        }

        @Override // kotlin.jvm.internal.CallableReference
        public String getSignature() {
            return "getMDrawerLayout$materialdrawer()Landroidx/drawerlayout/widget/DrawerLayout;";
        }

        @Override // kotlin.reflect.KProperty0
        public Object get() {
            return ((DrawerBuilder) this.receiver).getMDrawerLayout$materialdrawer();
        }

        @Override // kotlin.reflect.KMutableProperty0
        public void set(Object obj) {
            ((DrawerBuilder) this.receiver).setMDrawerLayout$materialdrawer((DrawerLayout) obj);
        }
    }

    public final void handleDrawerNavigation$materialdrawer(final Activity activity, boolean recreateActionBarDrawerToggle) {
        final DrawerBuilder drawerBuilder;
        View.OnClickListener onClickListener = new View.OnClickListener() { // from class: com.mikepenz.materialdrawer.DrawerBuilder$handleDrawerNavigation$toolbarNavigationListener$1
            @Override // android.view.View.OnClickListener
            public final void onClick(View v) {
                Drawer.OnDrawerNavigationListener mOnDrawerNavigationListener;
                ActionBarDrawerToggle mActionBarDrawerToggle = this.this$0.getMActionBarDrawerToggle();
                boolean zOnNavigationClickListener = false;
                if (mActionBarDrawerToggle != null && !mActionBarDrawerToggle.isDrawerIndicatorEnabled() && (mOnDrawerNavigationListener = this.this$0.getMOnDrawerNavigationListener()) != null) {
                    Intrinsics.checkExpressionValueIsNotNull(v, "v");
                    zOnNavigationClickListener = mOnDrawerNavigationListener.onNavigationClickListener(v);
                }
                if (zOnNavigationClickListener) {
                    return;
                }
                if (this.this$0.getMDrawerLayout$materialdrawer().isDrawerOpen(this.this$0.getMDrawerGravity())) {
                    this.this$0.getMDrawerLayout$materialdrawer().closeDrawer(this.this$0.getMDrawerGravity());
                } else {
                    this.this$0.getMDrawerLayout$materialdrawer().openDrawer(this.this$0.getMDrawerGravity());
                }
            }
        };
        if (recreateActionBarDrawerToggle) {
            this.mActionBarDrawerToggle = null;
        }
        if (this.mActionBarDrawerToggleEnabled && this.mActionBarDrawerToggle == null && this.mToolbar != null) {
            final DrawerLayout drawerLayout = this.mDrawerLayout;
            if (drawerLayout == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
            }
            final Toolbar toolbar = this.mToolbar;
            final int i = R.string.material_drawer_open;
            final int i2 = R.string.material_drawer_close;
            drawerBuilder = this;
            ActionBarDrawerToggle actionBarDrawerToggle = new ActionBarDrawerToggle(activity, drawerLayout, toolbar, i, i2) { // from class: com.mikepenz.materialdrawer.DrawerBuilder$handleDrawerNavigation$1
                @Override // androidx.appcompat.app.ActionBarDrawerToggle, androidx.drawerlayout.widget.DrawerLayout.DrawerListener
                public void onDrawerOpened(View drawerView) {
                    Intrinsics.checkParameterIsNotNull(drawerView, "drawerView");
                    Drawer.OnDrawerListener mOnDrawerListener = this.this$0.getMOnDrawerListener();
                    if (mOnDrawerListener != null) {
                        mOnDrawerListener.onDrawerOpened(drawerView);
                    }
                    super.onDrawerOpened(drawerView);
                }

                @Override // androidx.appcompat.app.ActionBarDrawerToggle, androidx.drawerlayout.widget.DrawerLayout.DrawerListener
                public void onDrawerClosed(View drawerView) {
                    Intrinsics.checkParameterIsNotNull(drawerView, "drawerView");
                    Drawer.OnDrawerListener mOnDrawerListener = this.this$0.getMOnDrawerListener();
                    if (mOnDrawerListener != null) {
                        mOnDrawerListener.onDrawerClosed(drawerView);
                    }
                    super.onDrawerClosed(drawerView);
                }

                @Override // androidx.appcompat.app.ActionBarDrawerToggle, androidx.drawerlayout.widget.DrawerLayout.DrawerListener
                public void onDrawerSlide(View drawerView, float slideOffset) {
                    Intrinsics.checkParameterIsNotNull(drawerView, "drawerView");
                    Drawer.OnDrawerListener mOnDrawerListener = this.this$0.getMOnDrawerListener();
                    if (mOnDrawerListener != null) {
                        mOnDrawerListener.onDrawerSlide(drawerView, slideOffset);
                    }
                    if (!this.this$0.getMAnimateActionBarDrawerToggle()) {
                        super.onDrawerSlide(drawerView, 0.0f);
                    } else {
                        super.onDrawerSlide(drawerView, slideOffset);
                    }
                }
            };
            drawerBuilder.mActionBarDrawerToggle = actionBarDrawerToggle;
            actionBarDrawerToggle.syncState();
        } else {
            drawerBuilder = this;
        }
        Toolbar toolbar2 = drawerBuilder.mToolbar;
        if (toolbar2 != null) {
            toolbar2.setNavigationOnClickListener(onClickListener);
        }
        ActionBarDrawerToggle actionBarDrawerToggle2 = drawerBuilder.mActionBarDrawerToggle;
        if (actionBarDrawerToggle2 != null) {
            actionBarDrawerToggle2.setToolbarNavigationClickListener(onClickListener);
            DrawerLayout drawerLayout2 = drawerBuilder.mDrawerLayout;
            if (drawerLayout2 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
            }
            drawerLayout2.addDrawerListener(actionBarDrawerToggle2);
            return;
        }
        DrawerLayout drawerLayout3 = drawerBuilder.mDrawerLayout;
        if (drawerLayout3 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        drawerLayout3.addDrawerListener(new DrawerLayout.DrawerListener() { // from class: com.mikepenz.materialdrawer.DrawerBuilder$handleDrawerNavigation$3$1
            @Override // androidx.drawerlayout.widget.DrawerLayout.DrawerListener
            public void onDrawerStateChanged(int newState) {
            }

            @Override // androidx.drawerlayout.widget.DrawerLayout.DrawerListener
            public void onDrawerSlide(View drawerView, float slideOffset) {
                Intrinsics.checkParameterIsNotNull(drawerView, "drawerView");
                Drawer.OnDrawerListener mOnDrawerListener = this.$this_run.getMOnDrawerListener();
                if (mOnDrawerListener != null) {
                    mOnDrawerListener.onDrawerSlide(drawerView, slideOffset);
                }
            }

            @Override // androidx.drawerlayout.widget.DrawerLayout.DrawerListener
            public void onDrawerOpened(View drawerView) {
                Intrinsics.checkParameterIsNotNull(drawerView, "drawerView");
                Drawer.OnDrawerListener mOnDrawerListener = this.$this_run.getMOnDrawerListener();
                if (mOnDrawerListener != null) {
                    mOnDrawerListener.onDrawerOpened(drawerView);
                }
            }

            @Override // androidx.drawerlayout.widget.DrawerLayout.DrawerListener
            public void onDrawerClosed(View drawerView) {
                Intrinsics.checkParameterIsNotNull(drawerView, "drawerView");
                Drawer.OnDrawerListener mOnDrawerListener = this.$this_run.getMOnDrawerListener();
                if (mOnDrawerListener != null) {
                    mOnDrawerListener.onDrawerClosed(drawerView);
                }
            }
        });
    }

    public Drawer buildView() {
        AccountHeader accountHeader;
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        if (this.mDrawerLayout == null) {
            withDrawerLayout(-1);
        }
        LayoutInflater layoutInflater = activity.getLayoutInflater();
        int i = R.layout.material_drawer_slider;
        DrawerLayout drawerLayout = this.mDrawerLayout;
        if (drawerLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        View viewInflate = layoutInflater.inflate(i, (ViewGroup) drawerLayout, false);
        if (viewInflate == null) {
            throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialize.view.ScrimInsetsRelativeLayout");
        }
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = (ScrimInsetsRelativeLayout) viewInflate;
        this.mSliderLayout = scrimInsetsRelativeLayout;
        if (scrimInsetsRelativeLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        Activity activity2 = activity;
        scrimInsetsRelativeLayout.setBackgroundColor(UIUtils.getThemeColorFromAttrOrRes(activity2, R.attr.material_drawer_background, R.color.material_drawer_background));
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout2 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        DrawerLayout.LayoutParams layoutParams = (DrawerLayout.LayoutParams) scrimInsetsRelativeLayout2.getLayoutParams();
        if (layoutParams != null) {
            layoutParams.gravity = this.mDrawerGravity;
            DrawerLayout.LayoutParams layoutParamsProcessDrawerLayoutParams = DrawerUtils.INSTANCE.processDrawerLayoutParams(this, layoutParams);
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout3 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout3 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            scrimInsetsRelativeLayout3.setLayoutParams(layoutParamsProcessDrawerLayoutParams);
        }
        createContent();
        Drawer drawer = new Drawer(this);
        AccountHeader accountHeader2 = this.mAccountHeader;
        if (accountHeader2 != null) {
            accountHeader2.setDrawer(drawer);
        }
        Bundle bundle = this.mSavedInstance;
        if (bundle != null && bundle.getBoolean(Drawer.BUNDLE_DRAWER_CONTENT_SWITCHED, false) && (accountHeader = this.mAccountHeader) != null) {
            accountHeader.toggleSelectionList(activity2);
        }
        handleShowOnLaunch();
        if (!this.mAppended && this.mGenerateMiniDrawer) {
            this.mMiniDrawer = new MiniDrawer().withDrawer(drawer).withAccountHeader(this.mAccountHeader);
        }
        this.mActivity = null;
        return drawer;
    }

    /* JADX INFO: renamed from: com.mikepenz.materialdrawer.DrawerBuilder$buildView$1, reason: invalid class name and case insensitive filesystem */
    /* JADX INFO: compiled from: DrawerBuilder.kt */
    @Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
    final /* synthetic */ class C00721 extends MutablePropertyReference0 {
        C00721(DrawerBuilder drawerBuilder) {
            super(drawerBuilder);
        }

        @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
        public String getName() {
            return "mDrawerLayout";
        }

        @Override // kotlin.jvm.internal.CallableReference
        public KDeclarationContainer getOwner() {
            return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
        }

        @Override // kotlin.jvm.internal.CallableReference
        public String getSignature() {
            return "getMDrawerLayout$materialdrawer()Landroidx/drawerlayout/widget/DrawerLayout;";
        }

        @Override // kotlin.reflect.KProperty0
        public Object get() {
            return ((DrawerBuilder) this.receiver).getMDrawerLayout$materialdrawer();
        }

        @Override // kotlin.reflect.KMutableProperty0
        public void set(Object obj) {
            ((DrawerBuilder) this.receiver).setMDrawerLayout$materialdrawer((DrawerLayout) obj);
        }
    }

    public Drawer append(Drawer result) {
        AccountHeader accountHeader;
        Intrinsics.checkParameterIsNotNull(result, "result");
        if (this.mUsed) {
            throw new RuntimeException("you must not reuse a DrawerBuilder builder");
        }
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        this.mUsed = true;
        this.mAppended = true;
        this.mDrawerLayout = result.getDrawerLayout();
        LayoutInflater layoutInflater = activity.getLayoutInflater();
        int i = R.layout.material_drawer_slider;
        DrawerLayout drawerLayout = this.mDrawerLayout;
        if (drawerLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        View viewInflate = layoutInflater.inflate(i, (ViewGroup) drawerLayout, false);
        if (viewInflate == null) {
            throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialize.view.ScrimInsetsRelativeLayout");
        }
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = (ScrimInsetsRelativeLayout) viewInflate;
        this.mSliderLayout = scrimInsetsRelativeLayout;
        if (scrimInsetsRelativeLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        Activity activity2 = activity;
        scrimInsetsRelativeLayout.setBackgroundColor(UIUtils.getThemeColorFromAttrOrRes(activity2, R.attr.material_drawer_background, R.color.material_drawer_background));
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout2 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        ViewGroup.LayoutParams layoutParams = scrimInsetsRelativeLayout2.getLayoutParams();
        if (layoutParams == null) {
            throw new TypeCastException("null cannot be cast to non-null type androidx.drawerlayout.widget.DrawerLayout.LayoutParams");
        }
        DrawerLayout.LayoutParams layoutParams2 = (DrawerLayout.LayoutParams) layoutParams;
        layoutParams2.gravity = this.mDrawerGravity;
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout3 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout3 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        scrimInsetsRelativeLayout3.setLayoutParams(DrawerUtils.INSTANCE.processDrawerLayoutParams(this, layoutParams2));
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout4 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout4 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        scrimInsetsRelativeLayout4.setId(R.id.material_drawer_slider_layout);
        DrawerLayout drawerLayout2 = this.mDrawerLayout;
        if (drawerLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
        }
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout5 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout5 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        drawerLayout2.addView(scrimInsetsRelativeLayout5, 1);
        createContent();
        Drawer drawer = new Drawer(this);
        Bundle bundle = this.mSavedInstance;
        if (bundle != null && bundle.getBoolean(Drawer.BUNDLE_DRAWER_CONTENT_SWITCHED_APPENDED, false) && (accountHeader = this.mAccountHeader) != null) {
            accountHeader.toggleSelectionList(activity2);
        }
        this.mActivity = null;
        return drawer;
    }

    private final void createContent() {
        RecyclerView recyclerViewInflate;
        Drawer.OnDrawerItemClickListener onDrawerItemClickListener;
        Activity activity = this.mActivity;
        if (activity == null) {
            throw new RuntimeException("please pass an activity first to use this call");
        }
        int iIntValue = -1;
        if (this.mCustomView != null) {
            LinearLayout.LayoutParams layoutParams = new LinearLayout.LayoutParams(-1, -1);
            layoutParams.weight = 1.0f;
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = this.mSliderLayout;
            if (scrimInsetsRelativeLayout == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            scrimInsetsRelativeLayout.addView(this.mCustomView, layoutParams);
            return;
        }
        if (this.mRecyclerView == null) {
            Activity activity2 = activity;
            LayoutInflater layoutInflaterFrom = LayoutInflater.from(activity2);
            int i = R.layout.material_drawer_recycler_view;
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout2 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout2 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            recyclerViewInflate = layoutInflaterFrom.inflate(i, (ViewGroup) scrimInsetsRelativeLayout2, false);
            Intrinsics.checkExpressionValueIsNotNull(recyclerViewInflate, "LayoutInflater.from(mAct…ew, mSliderLayout, false)");
            View viewFindViewById = recyclerViewInflate.findViewById(R.id.material_drawer_recycler_view);
            Intrinsics.checkExpressionValueIsNotNull(viewFindViewById, "contentView.findViewById…ial_drawer_recycler_view)");
            RecyclerView recyclerView = (RecyclerView) viewFindViewById;
            this.mRecyclerView = recyclerView;
            if (recyclerView == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerView.setItemAnimator(this.mItemAnimator);
            RecyclerView recyclerView2 = this.mRecyclerView;
            if (recyclerView2 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerView2.setFadingEdgeLength(0);
            RecyclerView recyclerView3 = this.mRecyclerView;
            if (recyclerView3 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerView3.setClipToPadding(false);
            RecyclerView recyclerView4 = this.mRecyclerView;
            if (recyclerView4 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            RecyclerView.LayoutManager layoutManager = this.mLayoutManager;
            if (layoutManager == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mLayoutManager");
            }
            recyclerView4.setLayoutManager(layoutManager);
            Boolean bool = this.mDisplayBelowStatusBar;
            int statusBarHeight = ((bool == null || Intrinsics.areEqual((Object) bool, (Object) true)) && !this.mSystemUIHidden) ? UIUtils.getStatusBarHeight(activity2) : 0;
            Resources resources = activity.getResources();
            Intrinsics.checkExpressionValueIsNotNull(resources, "mActivity.resources");
            int i2 = resources.getConfiguration().orientation;
            int navigationBarHeight = ((this.mTranslucentNavigationBar || this.mFullscreen) && !this.mSystemUIHidden && (i2 == 1 || (i2 == 2 && DrawerUIUtils.INSTANCE.isSystemBarOnBottom(activity2)))) ? UIUtils.getNavigationBarHeight(activity2) : 0;
            RecyclerView recyclerView5 = this.mRecyclerView;
            if (recyclerView5 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerView5.setPadding(0, statusBarHeight, 0, navigationBarHeight);
        } else {
            RecyclerView recyclerView6 = this.mRecyclerView;
            if (recyclerView6 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerViewInflate = recyclerView6;
        }
        LinearLayout.LayoutParams layoutParams2 = new LinearLayout.LayoutParams(-1, -1);
        layoutParams2.weight = 1.0f;
        ScrimInsetsRelativeLayout scrimInsetsRelativeLayout3 = this.mSliderLayout;
        if (scrimInsetsRelativeLayout3 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
        }
        scrimInsetsRelativeLayout3.addView(recyclerViewInflate, layoutParams2);
        if (this.mInnerShadow) {
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout4 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout4 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            View innerShadow = scrimInsetsRelativeLayout4.findViewById(R.id.material_drawer_inner_shadow);
            Intrinsics.checkExpressionValueIsNotNull(innerShadow, "innerShadow");
            innerShadow.setVisibility(0);
            innerShadow.bringToFront();
            if (this.mDrawerGravity == 8388611) {
                innerShadow.setBackgroundResource(R.drawable.material_drawer_shadow_left);
            } else {
                innerShadow.setBackgroundResource(R.drawable.material_drawer_shadow_right);
            }
        }
        if (this.mSliderBackgroundColor != 0) {
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout5 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout5 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            scrimInsetsRelativeLayout5.setBackgroundColor(this.mSliderBackgroundColor);
        } else if (this.mSliderBackgroundColorRes != -1) {
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout6 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout6 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            scrimInsetsRelativeLayout6.setBackgroundColor(ContextCompat.getColor(activity, this.mSliderBackgroundColorRes));
        } else if (this.mSliderBackgroundDrawable != null) {
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout7 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout7 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            UIUtils.setBackground(scrimInsetsRelativeLayout7, this.mSliderBackgroundDrawable);
        } else if (this.mSliderBackgroundDrawableRes != -1) {
            ScrimInsetsRelativeLayout scrimInsetsRelativeLayout8 = this.mSliderLayout;
            if (scrimInsetsRelativeLayout8 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSliderLayout");
            }
            UIUtils.setBackground(scrimInsetsRelativeLayout8, this.mSliderBackgroundDrawableRes);
        }
        DrawerUtils.INSTANCE.handleHeaderView(this);
        DrawerUtils.INSTANCE.handleFooterView(this, new View.OnClickListener() { // from class: com.mikepenz.materialdrawer.DrawerBuilder.createContent.2
            @Override // android.view.View.OnClickListener
            public final void onClick(View v) {
                Object tag = v.getTag(R.id.material_drawer_item);
                if (tag == null) {
                    throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialdrawer.model.interfaces.IDrawerItem<*>");
                }
                DrawerUtils drawerUtils = DrawerUtils.INSTANCE;
                DrawerBuilder drawerBuilder = DrawerBuilder.this;
                Intrinsics.checkExpressionValueIsNotNull(v, "v");
                drawerUtils.onFooterDrawerItemClick(drawerBuilder, (IDrawerItem) tag, v, true);
            }
        });
        SelectExtension<IDrawerItem<?>> selectExtension = this.mSelectExtension;
        if (selectExtension == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
        }
        selectExtension.setMultiSelect(this.mMultiSelect);
        if (this.mMultiSelect) {
            SelectExtension<IDrawerItem<?>> selectExtension2 = this.mSelectExtension;
            if (selectExtension2 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
            }
            selectExtension2.setSelectOnLongClick(false);
            SelectExtension<IDrawerItem<?>> selectExtension3 = this.mSelectExtension;
            if (selectExtension3 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
            }
            selectExtension3.setAllowDeselection(true);
        }
        if (this.adapterWrapper == null) {
            RecyclerView recyclerView7 = this.mRecyclerView;
            if (recyclerView7 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerView7.setAdapter(getAdapter$materialdrawer());
        } else {
            RecyclerView recyclerView8 = this.mRecyclerView;
            if (recyclerView8 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
            }
            recyclerView8.setAdapter(this.adapterWrapper);
        }
        if (this.mSelectedItemPosition == 0 && this.mSelectedItemIdentifier != 0) {
            this.mSelectedItemPosition = DrawerUtils.INSTANCE.getPositionByIdentifier(this, this.mSelectedItemIdentifier);
        }
        if (this.mHeaderView != null && this.mSelectedItemPosition == 0) {
            this.mSelectedItemPosition = 1;
        }
        SelectExtension<IDrawerItem<?>> selectExtension4 = this.mSelectExtension;
        if (selectExtension4 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
        }
        selectExtension4.deselect();
        SelectExtension<IDrawerItem<?>> selectExtension5 = this.mSelectExtension;
        if (selectExtension5 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
        }
        SelectExtension.select$default(selectExtension5, this.mSelectedItemPosition, false, false, 6, null);
        getAdapter$materialdrawer().setOnClickListener(new Function4<View, IAdapter<IDrawerItem<?>>, IDrawerItem<?>, Integer, Boolean>() { // from class: com.mikepenz.materialdrawer.DrawerBuilder.createContent.3
            {
                super(4);
            }

            @Override // kotlin.jvm.functions.Function4
            public /* bridge */ /* synthetic */ Boolean invoke(View view, IAdapter<IDrawerItem<?>> iAdapter, IDrawerItem<?> iDrawerItem, Integer num) {
                return Boolean.valueOf(invoke(view, iAdapter, iDrawerItem, num.intValue()));
            }

            public final boolean invoke(final View view, IAdapter<IDrawerItem<?>> iAdapter, IDrawerItem<?> item, final int i3) {
                final AnonymousClass3 anonymousClass3;
                final IDrawerItem<?> iDrawerItem;
                Intrinsics.checkParameterIsNotNull(iAdapter, "<anonymous parameter 1>");
                Intrinsics.checkParameterIsNotNull(item, "item");
                if (!(item instanceof Selectable) || item.getIsSelectable()) {
                    DrawerBuilder.this.resetStickyFooterSelection$materialdrawer();
                    DrawerBuilder.this.setMCurrentStickyFooterSelection$materialdrawer(-1);
                }
                final Ref.BooleanRef booleanRef = new Ref.BooleanRef();
                booleanRef.element = false;
                if (item instanceof AbstractDrawerItem) {
                    Drawer.OnDrawerItemClickListener onDrawerItemClickListener2 = ((AbstractDrawerItem) item).getOnDrawerItemClickListener();
                    booleanRef.element = onDrawerItemClickListener2 != null ? onDrawerItemClickListener2.onItemClick(view, i3, item) : false;
                }
                final Drawer.OnDrawerItemClickListener mOnDrawerItemClickListener = DrawerBuilder.this.getMOnDrawerItemClickListener();
                if (mOnDrawerItemClickListener == null) {
                    anonymousClass3 = this;
                    iDrawerItem = item;
                } else if (DrawerBuilder.this.getMDelayDrawerClickEvent() > 0) {
                    anonymousClass3 = this;
                    iDrawerItem = item;
                    new Handler().postDelayed(new Runnable() { // from class: com.mikepenz.materialdrawer.DrawerBuilder$createContent$3$$special$$inlined$let$lambda$1
                        @Override // java.lang.Runnable
                        public final void run() {
                            mOnDrawerItemClickListener.onItemClick(view, i3, iDrawerItem);
                        }
                    }, DrawerBuilder.this.getMDelayDrawerClickEvent());
                } else {
                    anonymousClass3 = this;
                    iDrawerItem = item;
                    booleanRef.element = mOnDrawerItemClickListener.onItemClick(view, i3, iDrawerItem);
                }
                if (!booleanRef.element) {
                    MiniDrawer mMiniDrawer = DrawerBuilder.this.getMMiniDrawer();
                    booleanRef.element = mMiniDrawer != null ? mMiniDrawer.onItemClick(iDrawerItem) : false;
                }
                if (!iDrawerItem.getSubItems().isEmpty()) {
                    return true;
                }
                if (!booleanRef.element) {
                    DrawerBuilder.this.closeDrawerDelayed$materialdrawer();
                }
                return booleanRef.element;
            }
        });
        getAdapter$materialdrawer().setOnLongClickListener(new Function4<View, IAdapter<IDrawerItem<?>>, IDrawerItem<?>, Integer, Boolean>() { // from class: com.mikepenz.materialdrawer.DrawerBuilder.createContent.4
            {
                super(4);
            }

            @Override // kotlin.jvm.functions.Function4
            public /* bridge */ /* synthetic */ Boolean invoke(View view, IAdapter<IDrawerItem<?>> iAdapter, IDrawerItem<?> iDrawerItem, Integer num) {
                return Boolean.valueOf(invoke(view, iAdapter, iDrawerItem, num.intValue()));
            }

            public final boolean invoke(View v, IAdapter<IDrawerItem<?>> iAdapter, IDrawerItem<?> item, int i3) {
                Intrinsics.checkParameterIsNotNull(v, "v");
                Intrinsics.checkParameterIsNotNull(iAdapter, "<anonymous parameter 1>");
                Intrinsics.checkParameterIsNotNull(item, "item");
                Drawer.OnDrawerItemLongClickListener mOnDrawerItemLongClickListener = DrawerBuilder.this.getMOnDrawerItemLongClickListener();
                if (mOnDrawerItemLongClickListener != null) {
                    return mOnDrawerItemLongClickListener.onItemLongClick(v, i3, item);
                }
                return false;
            }
        });
        RecyclerView recyclerView9 = this.mRecyclerView;
        if (recyclerView9 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mRecyclerView");
        }
        recyclerView9.scrollToPosition(0);
        Bundle bundle = this.mSavedInstance;
        if (bundle != null) {
            if (!this.mAppended) {
                SelectExtension<IDrawerItem<?>> selectExtension6 = this.mSelectExtension;
                if (selectExtension6 == null) {
                    Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
                }
                selectExtension6.deselect();
                getAdapter$materialdrawer().withSavedInstanceState(bundle, Drawer.BUNDLE_SELECTION);
                DrawerUtils.INSTANCE.setStickyFooterSelection(this, bundle.getInt(Drawer.BUNDLE_STICKY_FOOTER_SELECTION, -1), null);
            } else {
                SelectExtension<IDrawerItem<?>> selectExtension7 = this.mSelectExtension;
                if (selectExtension7 == null) {
                    Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
                }
                selectExtension7.deselect();
                getAdapter$materialdrawer().withSavedInstanceState(bundle, Drawer.BUNDLE_SELECTION_APPENDED);
                DrawerUtils.INSTANCE.setStickyFooterSelection(this, bundle.getInt(Drawer.BUNDLE_STICKY_FOOTER_SELECTION_APPENDED, -1), null);
            }
        }
        if (!this.mFireInitialOnClick || this.mOnDrawerItemClickListener == null) {
            return;
        }
        SelectExtension<IDrawerItem<?>> selectExtension8 = this.mSelectExtension;
        if (selectExtension8 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
        }
        if (!selectExtension8.getSelections().isEmpty()) {
            SelectExtension<IDrawerItem<?>> selectExtension9 = this.mSelectExtension;
            if (selectExtension9 == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mSelectExtension");
            }
            iIntValue = selectExtension9.getSelections().iterator().next().intValue();
        }
        IDrawerItem<?> drawerItem$materialdrawer = getDrawerItem$materialdrawer(iIntValue);
        if (drawerItem$materialdrawer == null || (onDrawerItemClickListener = this.mOnDrawerItemClickListener) == null) {
            return;
        }
        onDrawerItemClickListener.onItemClick(null, iIntValue, drawerItem$materialdrawer);
    }

    /* JADX INFO: renamed from: com.mikepenz.materialdrawer.DrawerBuilder$createContent$1, reason: invalid class name and case insensitive filesystem */
    /* JADX INFO: compiled from: DrawerBuilder.kt */
    @Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
    final /* synthetic */ class C00731 extends MutablePropertyReference0 {
        C00731(DrawerBuilder drawerBuilder) {
            super(drawerBuilder);
        }

        @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
        public String getName() {
            return "mRecyclerView";
        }

        @Override // kotlin.jvm.internal.CallableReference
        public KDeclarationContainer getOwner() {
            return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
        }

        @Override // kotlin.jvm.internal.CallableReference
        public String getSignature() {
            return "getMRecyclerView$materialdrawer()Landroidx/recyclerview/widget/RecyclerView;";
        }

        @Override // kotlin.reflect.KProperty0
        public Object get() {
            return ((DrawerBuilder) this.receiver).getMRecyclerView$materialdrawer();
        }

        @Override // kotlin.reflect.KMutableProperty0
        public void set(Object obj) {
            ((DrawerBuilder) this.receiver).setMRecyclerView$materialdrawer((RecyclerView) obj);
        }
    }

    public final void closeDrawerDelayed$materialdrawer() {
        if (this.mCloseOnClick) {
            if (this.mDelayOnDrawerClose > -1) {
                new Handler().postDelayed(new Runnable() { // from class: com.mikepenz.materialdrawer.DrawerBuilder$closeDrawerDelayed$1
                    @Override // java.lang.Runnable
                    public final void run() {
                        this.this$0.getMDrawerLayout$materialdrawer().closeDrawers();
                        if (this.this$0.getMScrollToTopAfterClick()) {
                            this.this$0.getMRecyclerView$materialdrawer().smoothScrollToPosition(0);
                        }
                    }
                }, this.mDelayOnDrawerClose);
                return;
            }
            DrawerLayout drawerLayout = this.mDrawerLayout;
            if (drawerLayout == null) {
                Intrinsics.throwUninitializedPropertyAccessException("mDrawerLayout");
            }
            drawerLayout.closeDrawers();
        }
    }

    public final IDrawerItem<?> getDrawerItem$materialdrawer(int position) {
        return (IDrawerItem) getAdapter$materialdrawer().getItem(position);
    }

    public final boolean checkDrawerItem$materialdrawer(int position, boolean includeOffset) {
        return getAdapter$materialdrawer().getItem(position) != null;
    }

    public final void resetStickyFooterSelection$materialdrawer() {
        ViewGroup viewGroup = this.mStickyFooterView;
        if (viewGroup == null || !(viewGroup instanceof LinearLayout)) {
            return;
        }
        int childCount = ((LinearLayout) viewGroup).getChildCount();
        for (int i = 0; i < childCount; i++) {
            View childAt = viewGroup.getChildAt(i);
            Intrinsics.checkExpressionValueIsNotNull(childAt, "it.getChildAt(i)");
            childAt.setActivated(false);
            View childAt2 = viewGroup.getChildAt(i);
            Intrinsics.checkExpressionValueIsNotNull(childAt2, "it.getChildAt(i)");
            childAt2.setSelected(false);
        }
    }
}
