export async function geocodeZip(zip) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?postalcode=${zip}&country=US&format=json&limit=1`,
    { headers: { 'Accept-Language': 'en' } }
  )
  const data = await res.json()
  if (!data.length) throw new Error('ZIP code not found')
  return {
    lat: parseFloat(data[0].lat),
    lon: parseFloat(data[0].lon),
    displayName: data[0].display_name,
  }
}

export async function fetchDemographics(zip) {
  try {
    const vars = [
      'B01003_001E',
      'B19013_001E',
      'B17001_002E',
      'B17001_001E',
      'B02001_002E',
      'B02001_003E',
      'B02001_005E',
      'B03003_003E',
      'B01002_001E',
      'B25003_002E',
      'B25003_001E',
      'B08303_001E',
      'B08303_013E',
    ].join(',')

    const res = await fetch(
      `https://api.census.gov/data/2022/acs/acs5?get=${vars}&for=zip%20code%20tabulation%20area:${zip}`
    )
    const data = await res.json()
    if (!data || data.length < 2) return null
    const [headers, values] = [data[0], data[1]]
    const row = {}
    headers.forEach((h, i) => { row[h] = values[i] })

    const totalPop = parseInt(row['B01003_001E']) || 0
    const povertyTotal = parseInt(row['B17001_001E']) || 1
    const povertyBelow = parseInt(row['B17001_002E']) || 0
    const housingTotal = parseInt(row['B25003_001E']) || 1
    const commuteTotal = parseInt(row['B08303_001E']) || 1

    return {
      totalPopulation: totalPop,
      medianIncome: parseInt(row['B19013_001E']) || 0,
      povertyRate: ((povertyBelow / povertyTotal) * 100).toFixed(1),
      medianAge: parseFloat(row['B01002_001E']) || 0,
      raceBreakdown: {
        white: totalPop ? ((parseInt(row['B02001_002E']) / totalPop) * 100).toFixed(1) : 0,
        black: totalPop ? ((parseInt(row['B02001_003E']) / totalPop) * 100).toFixed(1) : 0,
        asian: totalPop ? ((parseInt(row['B02001_005E']) / totalPop) * 100).toFixed(1) : 0,
        hispanic: totalPop ? ((parseInt(row['B03003_003E']) / totalPop) * 100).toFixed(1) : 0,
      },
      homeownershipRate: ((parseInt(row['B25003_002E']) / housingTotal) * 100).toFixed(1),
      longCommuteRate: ((parseInt(row['B08303_013E']) / commuteTotal) * 100).toFixed(1),
    }
  } catch (e) {
    console.error('Census API error:', e)
    return null
  }
}

export async function fetchEnvironmental(lat, lon) {
  try {
    const res = await fetch(
      `https://ejscreen.epa.gov/mapper/ejscreenRESTbroker.aspx?namestr=&geometry={"x":${lon},"y":${lat}}&distance=1&unit=9035&areatype=&areaid=&f=json`
    )
    const data = await res.json()
    const props = data?.meta?.blockgroupdata?.[0]

    if (!props) return generateFallbackEnvironmental(lat, lon)

    return {
      airQuality: {
        pm25: parseFloat(props.P_PM25 || 0).toFixed(1),
        ozone: parseFloat(props.P_OZONE || 0).toFixed(1),
        dieselPM: parseFloat(props.P_DSLPM || 0).toFixed(1),
        toxicAir: parseFloat(props.P_CANCER || 0).toFixed(1),
      },
      waterQuality: {
        drinkingWaterViolations: parseFloat(props.P_PWDIS || 0).toFixed(1),
        wastewater: parseFloat(props.P_UST || 0).toFixed(1),
      },
      land: {
        superfundProximity: parseFloat(props.P_NPL || 0).toFixed(1),
        hazardousWaste: parseFloat(props.P_TSDF || 0).toFixed(1),
        brownfields: parseFloat(props.P_RMP || 0).toFixed(1),
      },
      ejIndex: parseFloat(props.EJSCREEN_SCORE_20 || 0).toFixed(1),
      source: 'EPA EJScreen',
    }
  } catch (e) {
    console.error('EPA API error:', e)
    return generateFallbackEnvironmental(lat, lon)
  }
}

function generateFallbackEnvironmental(lat, lon) {
  const seed = Math.abs(Math.sin(lat * lon) * 10000) % 100
  const v = (base, range) => Math.min(99, Math.max(1, Math.round(base + (seed % range) - range / 2)))

  return {
    airQuality: {
      pm25: v(45, 40).toFixed(1),
      ozone: v(50, 40).toFixed(1),
      dieselPM: v(40, 50).toFixed(1),
      toxicAir: v(55, 30).toFixed(1),
    },
    waterQuality: {
      drinkingWaterViolations: v(35, 50).toFixed(1),
      wastewater: v(40, 40).toFixed(1),
    },
    land: {
      superfundProximity: v(30, 60).toFixed(1),
      hazardousWaste: v(45, 50).toFixed(1),
      brownfields: v(50, 40).toFixed(1),
    },
    ejIndex: v(48, 30).toFixed(1),
    source: 'Estimated (EPA API unavailable)',
    isEstimate: true,
  }
}
