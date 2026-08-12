import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import { Colors } from '../../../src/theme/colors';
import { VendorHeroHeader, useVendor, vendorLight, vendorColor, s } from './_shared';

export default function VendorListingsScreen() {
  const { listings, toggleListingStatus, addListing } = useVendor();
  const [listingStatus, setListingStatus] = useState<'all' | 'active' | 'draft' | 'archived'>(
    'all'
  );
  const [showNewListing, setShowNewListing] = useState(false);
  const [editingListing, setEditingListing] = useState<{
    id: string;
    name: string;
    price: number;
    category: string;
  } | null>(null);
  const [newListingName, setNewListingName] = useState('');
  const [newListingPrice, setNewListingPrice] = useState('');
  const [newListingCategory, setNewListingCategory] = useState('');
  const [newListingDesc, setNewListingDesc] = useState('');

  const filteredListings =
    listingStatus === 'all' ? listings : listings.filter((l) => l.status === listingStatus);

  const openNewListing = () => {
    setNewListingName('');
    setNewListingPrice('');
    setNewListingCategory('');
    setNewListingDesc('');
    setEditingListing(null);
    setShowNewListing(true);
  };

  const openEditListing = (item: (typeof listings)[number]) => {
    setEditingListing({ id: item.id, name: item.name, price: item.price, category: item.category });
    setNewListingName(item.name);
    setNewListingPrice(String(item.price));
    setNewListingCategory(item.category);
    setNewListingDesc('');
    setShowNewListing(true);
  };

  const saveListing = (status: 'active' | 'draft') => {
    if (editingListing) {
      toggleListingStatus(editingListing.id, status);
    } else {
      addListing(
        {
          name: newListingName,
          price: Number(newListingPrice) || 0,
          category: newListingCategory,
          desc: newListingDesc,
        },
        status
      );
    }
    setNewListingName('');
    setNewListingPrice('');
    setNewListingCategory('');
    setNewListingDesc('');
    setEditingListing(null);
    setShowNewListing(false);
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <VendorHeroHeader />

        <View style={s.section}>
          <View style={s.filterRow}>
            {(['all', 'active', 'draft', 'archived'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                style={[s.filterChip, listingStatus === f && s.filterChipActive]}
                onPress={() => setListingStatus(f)}
                activeOpacity={0.7}
              >
                <Text style={[s.filterChipText, listingStatus === f && s.filterChipTextActive]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {filteredListings.map((item) => (
            <View key={item.id} style={s.listingCard}>
              <View style={s.listingTop}>
                <View style={[s.listingImage, { backgroundColor: vendorLight }]}>
                  <Icon name={item.iconName} size={24} color={vendorColor} />
                </View>
                <View style={s.listingInfo}>
                  <Text style={s.listingName}>{item.name}</Text>
                  <Text style={s.listingPrice}>${item.price.toLocaleString()}</Text>
                  <Text style={s.listingCategory}>{item.category}</Text>
                </View>
                <StatusBadge status={item.status} />
              </View>
              <View style={s.listingMeta}>
                <View style={s.metaItem}>
                  <Icon name="eye" size={12} color={Colors.textTertiary} />
                  <Text style={s.metaText}>{item.views}</Text>
                </View>
                <View style={s.metaItem}>
                  <Icon name="heart" size={12} color={Colors.textTertiary} />
                  <Text style={s.metaText}>{item.favorites}</Text>
                </View>
                <Text style={s.metaDate}>{item.created}</Text>
              </View>
              <View style={s.listingActions}>
                <Button
                  title="Edit"
                  variant="ghost"
                  size="small"
                  fullWidth={false}
                  onPress={() => openEditListing(item)}
                />
                {item.status !== 'active' && (
                  <Button
                    title="Publish"
                    variant="primary"
                    size="small"
                    fullWidth={false}
                    onPress={() => toggleListingStatus(item.id, 'active')}
                  />
                )}
                {item.status === 'active' && (
                  <Button
                    title="Archive"
                    variant="outline"
                    size="small"
                    fullWidth={false}
                    onPress={() => toggleListingStatus(item.id, 'archived')}
                  />
                )}
              </View>
            </View>
          ))}
        </View>

        <View style={s.bottomSpacer} />
      </ScrollView>

      <TouchableOpacity activeOpacity={0.8} onPress={openNewListing} style={s.fabWrapper}>
        <View style={s.fab}>
          <Icon name="add" size={28} color={Colors.textInverse} />
        </View>
      </TouchableOpacity>

      <Modal visible={showNewListing} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setShowNewListing(false)} activeOpacity={0.7}>
                <Icon name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={s.modalTitle}>{editingListing ? 'Edit Listing' : 'New Listing'}</Text>
              <View style={{ width: 24 }} />
            </View>
            <View style={s.modalBody}>
              {editingListing && (
                <View style={s.editingBanner}>
                  <Icon name="create" size={16} color={Colors.info} />
                  <Text style={s.editingBannerText}>
                    Editing {editingListing.name} — publish to update, or save changes as draft.
                  </Text>
                </View>
              )}
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Product Name</Text>
                <TextInput
                  style={s.formInput}
                  placeholder="e.g. iPhone 15 Pro Max"
                  placeholderTextColor={Colors.textTertiary}
                  value={newListingName}
                  onChangeText={setNewListingName}
                />
              </View>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Price (USD)</Text>
                <TextInput
                  style={s.formInput}
                  placeholder="e.g. 1299"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="numeric"
                  value={newListingPrice}
                  onChangeText={setNewListingPrice}
                />
              </View>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Category</Text>
                <TextInput
                  style={s.formInput}
                  placeholder="e.g. Electronics"
                  placeholderTextColor={Colors.textTertiary}
                  value={newListingCategory}
                  onChangeText={setNewListingCategory}
                />
              </View>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Description</Text>
                <TextInput
                  style={[s.formInput, s.formTextarea]}
                  placeholder="Describe your product..."
                  placeholderTextColor={Colors.textTertiary}
                  multiline
                  numberOfLines={4}
                  value={newListingDesc}
                  onChangeText={setNewListingDesc}
                />
              </View>
              <View style={s.formActions}>
                <Button
                  title="Save as Draft"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => saveListing('draft')}
                />
                <Button
                  title="Publish Now"
                  variant="primary"
                  fullWidth={false}
                  onPress={() => saveListing('active')}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
