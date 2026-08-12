import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { useApp, UCPMerchant } from '../../../src/store/AppContext';
import { UcpHeader, MerchantModal, merchantTypeColor, s } from './_shared';

export default function UcpMerchantsScreen() {
  const { ucpMerchants } = useApp();
  const [selectedMerchant, setSelectedMerchant] = useState<UCPMerchant | null>(null);

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <UcpHeader title="Merchants" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {ucpMerchants.map((m) => {
          const { bg, fg } = merchantTypeColor(m);
          return (
            <TouchableOpacity
              key={m.id}
              style={s.merchantCard}
              activeOpacity={0.7}
              onPress={() => setSelectedMerchant(m)}
            >
              <View style={s.merchantTop}>
                <View style={[s.merchantIconLg, { backgroundColor: bg }]}>
                  <Icon name="storefront" size={22} color={fg} />
                </View>
                <View style={s.merchantInfo}>
                  <Text style={s.merchantName}>{m.name}</Text>
                  <Text style={s.merchantType}>
                    {m.type} {m.isVerified ? '✓ Verified' : 'Unverified'}
                  </Text>
                </View>
                <View style={[s.ratingBadge, { backgroundColor: Colors.starLight }]}>
                  <Icon name="star" size={12} color={Colors.star} />
                  <Text style={s.ratingText}>{m.rating}</Text>
                </View>
              </View>
              <View style={s.merchantBottom}>
                <Text style={s.merchantDetail}>{m.phone}</Text>
                <Text style={s.merchantDetail}>Last sync: {m.lastSync}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <MerchantModal merchant={selectedMerchant} onClose={() => setSelectedMerchant(null)} />
    </SafeAreaView>
  );
}
