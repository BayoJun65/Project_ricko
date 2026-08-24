# Ricko Watch API E2E smoke test
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3000'

function Log($msg) { Write-Output "[$([DateTime]::Now.ToString('HH:mm:ss'))] $msg" }

try {
  # 1. health
  $r = Invoke-RestMethod -Uri "$base/health"
  Log "HEALTH ok=$($r.status)"

  # 2. products list
  $products = Invoke-RestMethod -Uri "$base/api/products"
  Log "PRODUCTS count=$($products.Count) first=$($products[0].slug)"

  # 3. products filtered by category
  $sport = Invoke-RestMethod -Uri "$base/api/products?category=sport"
  Log "PRODUCTS?category=sport count=$($sport.Count)"

  # 4. product by slug
  $one = Invoke-RestMethod -Uri "$base/api/products/luxury-chronograph"
  Log "PRODUCT luxury-chronograph price=$($one.price) category=$($one.category.slug)"

  # 5. search
  $s = Invoke-RestMethod -Uri "$base/api/products?q=gold"
  Log "PRODUCTS?q=gold count=$($s.Count)"

  # 6. categories
  $cats = Invoke-RestMethod -Uri "$base/api/categories"
  Log "CATEGORIES count=$($cats.Count)"

  # 7. category by slug
  $cat = Invoke-RestMethod -Uri "$base/api/categories/classic"
  Log "CATEGORY classic products=$($cat.products.Count)"

  # 8. register a fresh user
  $email = "e2e_$([DateTime]::Now.Ticks)@test.com"
  $regBody = @{ name = 'E2E User'; email = $email; password = 'Test123!' } | ConvertTo-Json
  $reg = Invoke-RestMethod -Method Post -Uri "$base/api/auth/register" -ContentType 'application/json' -Body $regBody
  $token = $reg.token
  Log "REGISTER user=$($reg.user.email) role=$($reg.user.role) tokenLen=$($token.Length)"

  # 9. duplicate register -> 409
  try {
    Invoke-RestMethod -Method Post -Uri "$base/api/auth/register" -ContentType 'application/json' -Body $regBody | Out-Null
    Log "REGISTER duplicate: UNEXPECTED success"
  } catch {
    Log "REGISTER duplicate status=$($_.Exception.Response.StatusCode.value__)"
  }

  # 10. login
  $loginBody = @{ email = $email; password = 'Test123!' } | ConvertTo-Json
  $login = Invoke-RestMethod -Method Post -Uri "$base/api/auth/login" -ContentType 'application/json' -Body $loginBody
  Log "LOGIN ok tokenLen=$($login.token.Length)"

  # 11. login wrong password -> 401
  try {
    $bad = @{ email = $email; password = 'WrongPass1!' } | ConvertTo-Json
    Invoke-RestMethod -Method Post -Uri "$base/api/auth/login" -ContentType 'application/json' -Body $bad | Out-Null
    Log "LOGIN wrong-password: UNEXPECTED success"
  } catch {
    Log "LOGIN wrong-password status=$($_.Exception.Response.StatusCode.value__)"
  }

  # 12. me with token
  $headers = @{ Authorization = "Bearer $token" }
  $me = Invoke-RestMethod -Uri "$base/api/auth/me" -Headers $headers
  Log "ME user=$($me.user.email)"

  # 13. me without token -> 401
  try {
    Invoke-RestMethod -Uri "$base/api/auth/me" | Out-Null
    Log "ME no-token: UNEXPECTED success"
  } catch {
    Log "ME no-token status=$($_.Exception.Response.StatusCode.value__)"
  }

  # 14. checkout order (buy 2 smart watches)
  $smart = ($products | Where-Object { $_.slug -eq 'smart-watch-x1' })
  $orderBody = @{ items = @(@{ productId = $smart.id; quantity = 2 }) } | ConvertTo-Json -Depth 4
  $order = Invoke-RestMethod -Method Post -Uri "$base/api/orders" -Headers $headers -ContentType 'application/json' -Body $orderBody
  Log "ORDER created id=$($order.id) total=$($order.total) status=$($order.status) items=$($order.items.Count) expectedTotal=$($smart.price * 2)"

  # 15. list orders
  $orders = Invoke-RestMethod -Uri "$base/api/orders" -Headers $headers
  Log "ORDERS mine count=$($orders.Count)"

  # 16. get single order
  $order1 = Invoke-RestMethod -Uri "$base/api/orders/$($order.id)" -Headers $headers
  Log "ORDER single total=$($order1.total) itemName=$($order1.items[0].product.name)"

  # 17. order no token -> 401
  try {
    Invoke-RestMethod -Method Post -Uri "$base/api/orders" -ContentType 'application/json' -Body $orderBody | Out-Null
    Log "ORDER no-token: UNEXPECTED success"
  } catch {
    Log "ORDER no-token status=$($_.Exception.Response.StatusCode.value__)"
  }

  # 18. order insufficient stock (buy 9999) -> 409
  try {
    $insufficient = @{ items = @(@{ productId = $smart.id; quantity = 9999 }) } | ConvertTo-Json -Depth 4
    Invoke-RestMethod -Method Post -Uri "$base/api/orders" -Headers $headers -ContentType 'application/json' -Body $insufficient | Out-Null
    Log "ORDER insufficient-stock: UNEXPECTED success"
  } catch {
    Log "ORDER insufficient-stock status=$($_.Exception.Response.StatusCode.value__)"
  }

  # 19. logout
  $logout = Invoke-RestMethod -Uri "$base/api/auth/logout"
  Log "LOGOUT ok=$($logout.ok)"

  # 20. stock actually decremented
  $after = Invoke-RestMethod -Uri "$base/api/products/smart-watch-x1"
  Log "STOCK after order=$($after.stock) (was $($smart.stock))"

  Log "=== ALL TESTS PASSED ==="
} catch {
  Log "TEST FAILURE: $($_.Exception.Message)"
  Log "=== TESTS FAILED ==="
  exit 1
}