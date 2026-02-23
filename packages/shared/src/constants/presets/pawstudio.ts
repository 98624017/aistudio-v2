export interface PetPreset { readonly id: string; readonly name: string; readonly nameZh: string; readonly promptFragment: string; }

export const OUTFITS: readonly PetPreset[] = [
  { id: 'formal', name: 'Formal Suit', nameZh: '正式西装', promptFragment: 'wearing a formal business suit with tie' },
  { id: 'casual', name: 'Casual Hoodie', nameZh: '休闲卫衣', promptFragment: 'wearing a casual hoodie and sneakers' },
  { id: 'royal', name: 'Royal Robe', nameZh: '皇室长袍', promptFragment: 'wearing a royal robe with golden crown' },
  { id: 'superhero', name: 'Superhero Cape', nameZh: '超级英雄', promptFragment: 'wearing a superhero cape and mask' },
] as const;

export const PET_SCENES: readonly PetPreset[] = [
  { id: 'studio', name: 'Photo Studio', nameZh: '摄影棚', promptFragment: 'in a professional photography studio with clean backdrop' },
  { id: 'garden', name: 'Garden', nameZh: '花园', promptFragment: 'in a beautiful blooming garden with flowers' },
  { id: 'castle', name: 'Castle', nameZh: '城堡', promptFragment: 'in a grand medieval castle interior' },
  { id: 'space', name: 'Outer Space', nameZh: '太空', promptFragment: 'floating in outer space with stars and galaxies' },
] as const;

export const EXPRESSIONS: readonly PetPreset[] = [
  { id: 'happy', name: 'Happy', nameZh: '开心', promptFragment: 'with a happy joyful expression' },
  { id: 'serious', name: 'Serious', nameZh: '严肃', promptFragment: 'with a serious dignified expression' },
  { id: 'curious', name: 'Curious', nameZh: '好奇', promptFragment: 'with a curious inquisitive expression' },
] as const;
