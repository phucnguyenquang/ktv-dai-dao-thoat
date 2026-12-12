# Game rules and balance

Phúc, Gà and Bon have 47,000đ between them and an 18,680,000đ karaoke bill. Choose one hero and reach the green EXIT at the top of the club. Follow the mint chevron to the next accessible opening. The first catch costs a slipper, stuns overlapping pursuers for 1.5 seconds and grants 2.5 seconds of protection. A second catch or timeout ends the round.

## Round timing

- Start with 90 seconds. Each of two clock pickups adds five seconds.
- The manager starts immediately and lunges briefly in clear straight corridors. The guard activates at 60 seconds remaining with a directional flashlight cone that alerts the manager if you step inside. The accountant activates at 30 seconds and drops a 3.2-second receipt tripwire that slows movement by 35%. Extra time never removes an active pursuer.
- At 18 and 42 seconds **elapsed**, trigger two different events from the shuffled queue. The warning appears two seconds ahead.
- The three maps are Kim Cương (18,680,000đ), Thiên Đường (28,880,000đ) and Hoàng Gia (48,680,000đ). Players can pick a venue directly, play randomly, or enter the daily seeded **Bill Hôm Nay** run. Look for STAFF shortcuts between the VIP area, corridors and lobby.

## Controls and skills

Move with WASD, arrows or the virtual stick. Press Space or the skill button to activate your signature skill; reaching a ×2 pickup chain recharges a spent skill once per run. Press E or the contextual button for nearby NPCs. Escape or the pause button suspends play.

| Hero | Skill | Effect |
| --- | --- | --- |
| Phúc | Đại gia tốc độ | Four seconds of 80% extra speed and capture protection |
| Gà | Giọng ca hủy diệt | Stun the manager for four seconds and other pursuers within four cells for two seconds |
| Bon | Mưa tiền âm phủ | Lure pursuers to the activation point for five seconds with capture protection |

## Encounters

Three different NPCs appear each round. Each successful interaction consumes that NPC's action.

| NPC | Decision |
| --- | --- |
| Hân Giữ Dép | Recover a missing slipper without gaining another rescue. Run faster for six seconds while attracting attention. |
| My Livestream | Get the manager into the frame to freeze him for three seconds. An early attempt can be retried. |
| Đào Auto-Tune | Stop to sing for a second, then knock the manager and player apart. |
| Nhi Xe Đẩy | Ride horizontally in the direction shown by the arrows. |
| Vy Chấm Công | Trade speed for a five-second disguise. Interacting again or using a skill removes it. |
| Linh Chốt Bill | Leave a receipt barrier that delays nearby pursuers for three seconds. |

| Random event | Duration | Effect |
| --- | --- | --- |
| Cúp điện | 5 s | Reduced visibility |
| Sinh nhật phòng bên | 4 s | Crossing guests slow nearby characters |
| Sàn vừa lau | 6 s | Movement gains inertia |
| Mẹ gọi video | 3 s | Rejecting the call alerts pursuers |
| Remix căng cực | 5 s | Movement speeds increase by 25% |
| Chủ quán kiểm tra | 3 s | Pursuers stop |
| Chú Bảy giành mic | 3 s | A guest distracts the manager. |
| Alo, anh đang họp | 4 s | Temporary disguise, removable like Vy’s apron. |
| Hết pin micro | 4 s | Percussion only, pursuers move at 60% speed. |
| Ai chèn bài tao? | 4 s | An argument stalls nearby pursuers in sight. |
| Khui bia trúng thưởng | 5 s | Collect caps for 50 points each. |
| Một bài cuối thôi | 3 s | Pursuers dance in place. |

## Score and persistence

Microphones give 200 points and fruit gives 100. Chain either pickup within eight seconds for ×1, ×1.5 and then ×2. Other items do not extend the chain. Losing a slipper resets the chain. Energy drinks grant a temporary speed boost. Banana peels briefly interrupt steering. Winning adds `1000 + 20 × floor(seconds remaining)`.

Winning in disguise gives Nhân viên xuất sắc, ahead of Chân trần đại hiệp for a missing slipper and Thoát nạn otherwise. Capture gives Ở lại rửa ly and timeout gives Gia hạn phòng. Chạy lại keeps the map and hero and shuffles the cast and events.

Only wins enter the top five. Higher scores rank first, then faster rounded completion times. The seven badges cover escaping in slippers, escaping in disguise, livestreaming the manager, collecting all four fruit plates, escaping without a skill, getting caught ten times and winning with all three heroes. Timeouts do not count as captures.

See [simulation rules](../src/sim.ts) and [result handling](../src/main.ts) when tuning these values.
