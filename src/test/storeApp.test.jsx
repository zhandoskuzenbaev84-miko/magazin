import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from '../App';

describe('FACE SHOP magazin funksiyalari va kamera xavfsizligi', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('12 ta mahsulotni ko‘rsatadi, qidiruv va kategoriya filtri ishlaydi', () => {
    render(<App />);
    const cards = screen.getAllByTestId(/^product-card-/);
    expect(cards).toHaveLength(12);

    // Qidiruv
    const searchInput = screen.getByPlaceholderText('Mahsulot qidirish...');
    fireEvent.change(searchInput, { target: { value: 'Mexanik Klaviatura' } });
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Mexanik Klaviatura RGB' })).toBeInTheDocument();

    // Tozalash va kategoriya filtri
    fireEvent.change(searchInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Audio' }));
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(3);
  });

  it('savatga qo‘shish, sonini o‘zgartirish, o‘chirish va jami narxni hisoblaydi', () => {
    render(<App />);

    // Birinchi mahsulot (Quloqchin Pro X - 199 000 so'm) ni savatga qo'shish
    const addButtons = screen.getAllByRole('button', { name: /Savatga qo‘shish/i });
    fireEvent.click(addButtons[0]);

    expect(screen.getByTestId('badge-cart')).toHaveTextContent('1');

    // Savat sahifasiga o'tish
    const nav = screen.getByRole('navigation', { name: /Asosiy menyu/i });
    fireEvent.click(within(nav).getByRole('button', { name: /Savat/i }));
    expect(screen.getByTestId('cart-total')).toHaveTextContent("199 000 so'm");

    // Sonini oshirish -> 2 dona = 398 000 so'm
    fireEvent.click(screen.getByRole('button', { name: /sonini oshirish/i }));
    expect(screen.getByTestId('cart-qty-prod-1')).toHaveTextContent('2');
    expect(screen.getByTestId('cart-total')).toHaveTextContent("398 000 so'm");

    // O'chirish
    fireEvent.click(screen.getByRole('button', { name: /o'chirish/i }));
    expect(screen.getByText(/Savatingiz hozircha bo‘sh/i)).toBeInTheDocument();
  });

  it('demo profilni localStorage da biometrik ma’lumotsiz saqlaydi va qayta ochilganda salomlashadi', () => {
    const { unmount } = render(<App />);
    const nav = screen.getByRole('navigation', { name: /Asosiy menyu/i });
    fireEvent.click(within(nav).getByRole('button', { name: /Profil/i }));

    fireEvent.change(screen.getByLabelText(/Ism \(demo\)/i), {
      target: { value: 'Demo Ali' },
    });
    fireEvent.change(screen.getByLabelText(/Email \(demo\)/i), {
      target: { value: 'ali@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Kirishni tasdiqlash' }));

    expect(screen.getAllByText(/Xush kelibsiz, Demo Ali!/i).length).toBeGreaterThan(0);

    // localStorage da rasm yoki biometrik ma'lumot yo'qligini tekshirish
    const saved = localStorage.getItem('faceshop_demo_profiles_v1');
    expect(saved).toContain('Demo Ali');
    expect(saved).not.toContain('descriptor');
    expect(saved).not.toContain('data:image');

    // Qayta ochilganda ism bilan salomlashadi
    unmount();
    render(<App />);
    expect(screen.getByText(/Xush kelibsiz, Demo Ali!/i)).toBeInTheDocument();
  });

  it('kamera ruxsati rad etilsa sayt buzilmaydi va tushunarli xabar chiqaradi', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(
          Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })
        ),
      },
    });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Kamerali kirish/i }));
    fireEvent.click(screen.getByRole('button', { name: /Kamerani yoqish/i }));

    await waitFor(() => {
      expect(screen.getByTestId('camera-error-box')).toHaveTextContent(
        /Kamera ruxsati rad etildi/i
      );
    });
  });

  it('Stop bosilganda kamera oqimi tracklari to‘xtatiladi', async () => {
    const stopTrackMock = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: stopTrackMock }],
        }),
      },
    });

    const { cameraManager } = await import('../vision/cameraManager').then((m) => ({
      cameraManager: m,
    }));
    const videoEl = document.createElement('video');
    videoEl.play = vi.fn().mockResolvedValue();

    await cameraManager.startLowResCamera('face', videoEl);
    expect(cameraManager.getCameraState().isActive).toBe(true);

    cameraManager.stopActiveCamera('face');
    expect(stopTrackMock).toHaveBeenCalledTimes(1);
    expect(cameraManager.getCameraState().isActive).toBe(false);
  });
});
