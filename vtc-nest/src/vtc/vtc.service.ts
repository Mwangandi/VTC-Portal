import { Injectable, Logger } from '@nestjs/common';
import { FrappeService } from '../frappe/frappe.service';
import { FrappeVTC } from '../frappe/frappe.types';

const FALLBACK_COUNTIES = [
  { name: 'Taita Taveta', county: 'Taita Taveta', county_code: '006' },
  { name: 'Nairobi', county: 'Nairobi', county_code: '047' },
  { name: 'Mombasa', county: 'Mombasa', county_code: '001' },
  { name: 'Kwale', county: 'Kwale', county_code: '002' },
  { name: 'Kilifi', county: 'Kilifi', county_code: '003' },
  { name: 'Kiambu', county: 'Kiambu', county_code: '022' },
  { name: 'Nakuru', county: 'Nakuru', county_code: '032' },
  { name: 'Kisumu', county: 'Kisumu', county_code: '042' },
  { name: 'Baringo', county: 'Baringo', county_code: '030' },
  { name: 'Bomet', county: 'Bomet', county_code: '036' },
  { name: 'Bungoma', county: 'Bungoma', county_code: '039' },
  { name: 'Busia', county: 'Busia', county_code: '040' },
  { name: 'Elgeyo-Marakwet', county: 'Elgeyo-Marakwet', county_code: '028' },
  { name: 'Embu', county: 'Embu', county_code: '014' },
  { name: 'Garissa', county: 'Garissa', county_code: '007' },
  { name: 'Homa Bay', county: 'Homa Bay', county_code: '043' },
  { name: 'Isiolo', county: 'Isiolo', county_code: '011' },
  { name: 'Kajiado', county: 'Kajiado', county_code: '034' },
  { name: 'Kakamega', county: 'Kakamega', county_code: '037' },
  { name: 'Kericho', county: 'Kericho', county_code: '035' },
  { name: 'Kirinyaga', county: 'Kirinyaga', county_code: '020' },
  { name: 'Kisii', county: 'Kisii', county_code: '045' },
  { name: 'Kitui', county: 'Kitui', county_code: '015' },
  { name: 'Laikipia', county: 'Laikipia', county_code: '031' },
  { name: 'Lamu', county: 'Lamu', county_code: '005' },
  { name: 'Machakos', county: 'Machakos', county_code: '016' },
  { name: 'Makueni', county: 'Makueni', county_code: '017' },
  { name: 'Mandera', county: 'Mandera', county_code: '009' },
  { name: 'Marsabit', county: 'Marsabit', county_code: '010' },
  { name: 'Meru', county: 'Meru', county_code: '012' },
  { name: 'Migori', county: 'Migori', county_code: '044' },
  { name: 'Murang\'a', county: 'Murang\'a', county_code: '021' },
  { name: 'Nandi', county: 'Nandi', county_code: '029' },
  { name: 'Narok', county: 'Narok', county_code: '033' },
  { name: 'Nyamira', county: 'Nyamira', county_code: '046' },
  { name: 'Nyandarua', county: 'Nyandarua', county_code: '018' },
  { name: 'Nyeri', county: 'Nyeri', county_code: '019' },
  { name: 'Samburu', county: 'Samburu', county_code: '025' },
  { name: 'Siaya', county: 'Siaya', county_code: '041' },
  { name: 'Tana River', county: 'Tana River', county_code: '004' },
  { name: 'Tharaka-Nithi', county: 'Tharaka-Nithi', county_code: '013' },
  { name: 'Trans Nzoia', county: 'Trans Nzoia', county_code: '026' },
  { name: 'Turkana', county: 'Turkana', county_code: '023' },
  { name: 'Uasin Gishu', county: 'Uasin Gishu', county_code: '027' },
  { name: 'Vihiga', county: 'Vihiga', county_code: '038' },
  { name: 'Wajir', county: 'Wajir', county_code: '008' },
  { name: 'West Pokot', county: 'West Pokot', county_code: '024' }
];

const FALLBACK_SUB_COUNTIES = [
  // Taita Taveta
  { name: 'Mwatate', parent_county: 'Taita Taveta', subcounty_name: 'Mwatate' },
  { name: 'Voi', parent_county: 'Taita Taveta', subcounty_name: 'Voi' },
  { name: 'Wundanyi', parent_county: 'Taita Taveta', subcounty_name: 'Wundanyi' },
  { name: 'Taveta', parent_county: 'Taita Taveta', subcounty_name: 'Taveta' },

  // Nairobi
  { name: 'Westlands', parent_county: 'Nairobi', subcounty_name: 'Westlands' },
  { name: 'Dagoretti', parent_county: 'Nairobi', subcounty_name: 'Dagoretti' },
  { name: 'Lang\'ata', parent_county: 'Nairobi', subcounty_name: 'Lang\'ata' },
  { name: 'Kibra', parent_county: 'Nairobi', subcounty_name: 'Kibra' },
  { name: 'Kasarani', parent_county: 'Nairobi', subcounty_name: 'Kasarani' },
  { name: 'Embakasi', parent_county: 'Nairobi', subcounty_name: 'Embakasi' },

  // Mombasa
  { name: 'Mvita', parent_county: 'Mombasa', subcounty_name: 'Mvita' },
  { name: 'Nyali', parent_county: 'Mombasa', subcounty_name: 'Nyali' },
  { name: 'Likoni', parent_county: 'Mombasa', subcounty_name: 'Likoni' },
  { name: 'Kisauni', parent_county: 'Mombasa', subcounty_name: 'Kisauni' },
  { name: 'Changamwe', parent_county: 'Mombasa', subcounty_name: 'Changamwe' },

  // Kwale
  { name: 'Matuga', parent_county: 'Kwale', subcounty_name: 'Matuga' },
  { name: 'Msambweni', parent_county: 'Kwale', subcounty_name: 'Msambweni' },

  // Kilifi
  { name: 'Malindi', parent_county: 'Kilifi', subcounty_name: 'Malindi' },
  { name: 'Kaloleni', parent_county: 'Kilifi', subcounty_name: 'Kaloleni' },

  // Kiambu
  { name: 'Ruiru', parent_county: 'Kiambu', subcounty_name: 'Ruiru' },
  { name: 'Kikuyu', parent_county: 'Kiambu', subcounty_name: 'Kikuyu' },

  // Nakuru
  { name: 'Naivasha', parent_county: 'Nakuru', subcounty_name: 'Naivasha' },
  { name: 'Nakuru East', parent_county: 'Nakuru', subcounty_name: 'Nakuru East' },

  // Kisumu
  { name: 'Kisumu Central', parent_county: 'Kisumu', subcounty_name: 'Kisumu Central' }
];

const FALLBACK_WARDS = [
  // Taita Taveta -> Mwatate
  { name: 'Mwatate Ward', parent_sub_county: 'Mwatate', ward_name: 'Mwatate' },
  { name: 'Bura Ward', parent_sub_county: 'Mwatate', ward_name: 'Bura' },
  { name: 'Chawia Ward', parent_sub_county: 'Mwatate', ward_name: 'Chawia' },
  { name: 'Rong\'e Ward', parent_sub_county: 'Mwatate', ward_name: 'Rong\'e' },
  // Taita Taveta -> Voi
  { name: 'Voi Ward', parent_sub_county: 'Voi', ward_name: 'Voi' },
  { name: 'Kaloleni Ward', parent_sub_county: 'Voi', ward_name: 'Kaloleni' },
  { name: 'Mbololo Ward', parent_sub_county: 'Voi', ward_name: 'Mbololo' },
  { name: 'Sagalla Ward', parent_sub_county: 'Voi', ward_name: 'Sagalla' },
  // Taita Taveta -> Wundanyi
  { name: 'Wundanyi/Mbale Ward', parent_sub_county: 'Wundanyi', ward_name: 'Wundanyi/Mbale' },
  { name: 'Werugha Ward', parent_sub_county: 'Wundanyi', ward_name: 'Werugha' },
  { name: 'Wumingu/Kishushe Ward', parent_sub_county: 'Wundanyi', ward_name: 'Wumingu/Kishushe' },
  { name: 'Mwanda/Mghange Ward', parent_sub_county: 'Wundanyi', ward_name: 'Mwanda/Mghange' },
  // Taita Taveta -> Taveta
  { name: 'Chala Ward', parent_sub_county: 'Taveta', ward_name: 'Chala' },
  { name: 'Mahuoo Ward', parent_sub_county: 'Taveta', ward_name: 'Mahuoo' },
  { name: 'Bomani Ward', parent_sub_county: 'Taveta', ward_name: 'Bomani' },
  { name: 'Mboghoni Ward', parent_sub_county: 'Taveta', ward_name: 'Mboghoni' },

  // Nairobi -> Westlands
  { name: 'Kitisuru Ward', parent_sub_county: 'Westlands', ward_name: 'Kitisuru' },
  { name: 'Parklands Ward', parent_sub_county: 'Westlands', ward_name: 'Parklands' },
  { name: 'Karura Ward', parent_sub_county: 'Westlands', ward_name: 'Karura' },
  { name: 'Kangemi Ward', parent_sub_county: 'Westlands', ward_name: 'Kangemi' },
  // Nairobi -> Dagoretti
  { name: 'Kawangware Ward', parent_sub_county: 'Dagoretti', ward_name: 'Kawangware' },
  { name: 'Riruta Ward', parent_sub_county: 'Dagoretti', ward_name: 'Riruta' },
  // Nairobi -> Lang'ata
  { name: 'Karen Ward', parent_sub_county: 'Lang\'ata', ward_name: 'Karen' },
  { name: 'South C Ward', parent_sub_county: 'Lang\'ata', ward_name: 'South C' },
  // Nairobi -> Kibra
  { name: 'Laini Saba Ward', parent_sub_county: 'Kibra', ward_name: 'Laini Saba' },
  { name: 'Makina Ward', parent_sub_county: 'Kibra', ward_name: 'Makina' },
  // Nairobi -> Kasarani
  { name: 'Mwiki Ward', parent_sub_county: 'Kasarani', ward_name: 'Mwiki' },
  { name: 'Ruai Ward', parent_sub_county: 'Kasarani', ward_name: 'Ruai' },
  // Nairobi -> Embakasi
  { name: 'Pipeline Ward', parent_sub_county: 'Embakasi', ward_name: 'Pipeline' },
  { name: 'Imara Daima Ward', parent_sub_county: 'Embakasi', ward_name: 'Imara Daima' },

  // Mombasa -> Mvita
  { name: 'Tudor Ward', parent_sub_county: 'Mvita', ward_name: 'Tudor' },
  { name: 'Majengo Ward', parent_sub_county: 'Mvita', ward_name: 'Majengo' },
  // Mombasa -> Nyali
  { name: 'Kongowea Ward', parent_sub_county: 'Nyali', ward_name: 'Kongowea' },
  { name: 'Bamburi Ward', parent_sub_county: 'Nyali', ward_name: 'Bamburi' },
  // Mombasa -> Likoni
  { name: 'Mtongwe Ward', parent_sub_county: 'Likoni', ward_name: 'Mtongwe' },
  { name: 'Timbwani Ward', parent_sub_county: 'Likoni', ward_name: 'Timbwani' },

  // Kwale -> Matuga
  { name: 'Tsimba Ward', parent_sub_county: 'Matuga', ward_name: 'Tsimba' },
  { name: 'Waa Ward', parent_sub_county: 'Matuga', ward_name: 'Waa' },
  // Kwale -> Msambweni
  { name: 'Ukunda Ward', parent_sub_county: 'Msambweni', ward_name: 'Ukunda' },
  { name: 'Kinondo Ward', parent_sub_county: 'Msambweni', ward_name: 'Kinondo' },

  // Kilifi -> Malindi
  { name: 'Malindi Town Ward', parent_sub_county: 'Malindi', ward_name: 'Malindi Town' },
  { name: 'Kakuyuni Ward', parent_sub_county: 'Malindi', ward_name: 'Kakuyuni' },
  // Kilifi -> Kaloleni
  { name: 'Kaloleni Ward', parent_sub_county: 'Kaloleni', ward_name: 'Kaloleni' },
  { name: 'Mariakani Ward', parent_sub_county: 'Kaloleni', ward_name: 'Mariakani' },

  // Kiambu -> Ruiru
  { name: 'Biashara Ward', parent_sub_county: 'Ruiru', ward_name: 'Biashara' },
  { name: 'Kahawa Sukari Ward', parent_sub_county: 'Ruiru', ward_name: 'Kahawa Sukari' },
  // Kiambu -> Kikuyu
  { name: 'Kikuyu Ward', parent_sub_county: 'Kikuyu', ward_name: 'Kikuyu' },
  { name: 'Kinoo Ward', parent_sub_county: 'Kikuyu', ward_name: 'Kinoo' },

  // Nakuru -> Naivasha
  { name: 'Naivasha Town Ward', parent_sub_county: 'Naivasha', ward_name: 'Naivasha Town' },
  { name: 'Lakeview Ward', parent_sub_county: 'Naivasha', ward_name: 'Lakeview' },
  // Nakuru -> Nakuru East
  { name: 'Biashara Ward', parent_sub_county: 'Nakuru East', ward_name: 'Biashara' },
  { name: 'Flamingo Ward', parent_sub_county: 'Nakuru East', ward_name: 'Flamingo' },

  // Kisumu -> Kisumu Central
  { name: 'Market Ward', parent_sub_county: 'Kisumu Central', ward_name: 'Market' },
  { name: 'Kondele Ward', parent_sub_county: 'Kisumu Central', ward_name: 'Kondele' }
];

const FALLBACK_VTCS = [
  {
    name: 'Mwatate VTC',
    sub_county: 'Mwatate',
    ward: 'Mwatate Ward',
    vtc_manager_name: 'John Mghalu',
    vtc_manager_phone_number: '0711223344',
    vtc_manager_email: 'mwatatevtc@taitataveta.go.ke',
  },
  {
    name: 'Voi VTC',
    sub_county: 'Voi',
    ward: 'Voi Ward',
    vtc_manager_name: 'Agnes Mutuku',
    vtc_manager_phone_number: '0722334455',
    vtc_manager_email: 'voivtc@taitataveta.go.ke',
  },
  {
    name: 'Wundanyi VTC',
    sub_county: 'Wundanyi',
    ward: 'Wundanyi/Mbale Ward',
    vtc_manager_name: 'Peter Mwasi',
    vtc_manager_phone_number: '0733445566',
    vtc_manager_email: 'wundanyivtc@taitataveta.go.ke',
  },
  {
    name: 'Taveta VTC',
    sub_county: 'Taveta',
    ward: 'Mahuoo Ward',
    vtc_manager_name: 'Sarah Kighendo',
    vtc_manager_phone_number: '0744556677',
    vtc_manager_email: 'tavetavtc@taitataveta.go.ke',
  },
];

@Injectable()
export class VtcService {
  private readonly logger = new Logger(VtcService.name);

  constructor(private readonly frappe: FrappeService) {}

  async findAll(): Promise<FrappeVTC[]> {
    try {
      return await this.frappe.listDocs<FrappeVTC>(
        'VTC Centre',
        {
          fields: JSON.stringify([
            'name',
            'sub_county',
            'ward',
            'vtc_manager_name',
            'vtc_manager_phone_number',
            'vtc_manager_email',
          ]),
          limit_page_length: 500,
          order_by: 'name asc',
        },
      );
    } catch (err: any) {
      this.logger.warn(`Failed to fetch VTC Centre list from Frappe: ${err.message}. Returning local fallback dataset.`);
      return FALLBACK_VTCS;
    }
  }

  async findOne(name: string): Promise<FrappeVTC> {
    try {
      return await this.frappe.getDoc<FrappeVTC>('VTC Centre', name);
    } catch (err: any) {
      this.logger.warn(`Failed to fetch VTC Centre "${name}" from Frappe: ${err.message}. Searching local fallbacks.`);
      const local = FALLBACK_VTCS.find((v) => v.name.toLowerCase() === name.toLowerCase());
      if (local) return local;
      throw err;
    }
  }

  async findQualifications(): Promise<string[]> {
    const defaultQualifications = [
      'KCPE',
      'KCSE',
      'Artisan Certificate',
      'Craft Certificate',
      'Diploma',
      'Degree',
    ];

    try {
      const meta = await this.frappe.getDoc<any>('DocType', 'VTC Application Form');
      if (meta && meta.fields) {
        const qualificationField = meta.fields.find(
          (f: any) =>
            f.fieldname === 'highest_academic_qualification' ||
            f.fieldname === 'academic_qualification' ||
            f.fieldname === 'qualification'
        );

        if (qualificationField) {
          if (qualificationField.fieldtype === 'Link' && qualificationField.options) {
            const targetDocType = qualificationField.options;
            this.logger.log(`Qualification field is a Link pointing to: ${targetDocType}. Querying...`);
            try {
              const res = await this.frappe.listDocs<any>(targetDocType, {
                fields: JSON.stringify(['name']),
                limit_page_length: 500,
                order_by: 'name asc',
              });
              if (res && res.length > 0) {
                return res.map((item) => item.name);
              }
            } catch (errLink: any) {
              this.logger.warn(`Failed searching ${targetDocType} Link options: ${errLink.message}`);
            }
          } else if (qualificationField.options) {
            const options = qualificationField.options
              .split('\n')
              .map((o: string) => o.trim())
              .filter(Boolean);
            if (options.length > 0) {
              this.logger.log(`Successfully fetched qualifications from the VTC Application Form Select options: ${options.length} found.`);
              return options;
            }
          }
        }
      }
    } catch (err: any) {
      this.logger.warn(`Failed to inspect qualifications from 'VTC Application Form' metadata: ${err.message}. Using default list.`);
    }

    return defaultQualifications;
  }

  async findCounties() {
    // 1. First attempt: try to parse county fields from 'VTC Application Form' DocType definition
    try {
      const meta = await this.frappe.getDoc<any>('DocType', 'VTC Application Form');
      if (meta && meta.fields) {
        const countyField = meta.fields.find((f: any) => f.fieldname === 'county' || f.fieldname === 'county_of_residence');
        if (countyField) {
          if (countyField.fieldtype === 'Link' && countyField.options) {
            const targetDocType = countyField.options;
            this.logger.log(`County field is a Link pointing to: ${targetDocType}. Querying...`);
            try {
              const res = await this.frappe.listDocs<any>(targetDocType, {
                fields: JSON.stringify(['name', 'county', 'county_code']),
                limit_page_length: 500,
                order_by: 'name asc',
              });
              if (res && res.length > 0) {
                return res.map((c) => ({
                  name: c.name,
                  county: c.county || c.name || '',
                  county_code: c.county_code || '',
                }));
              }
            } catch (errLink: any) {
              this.logger.warn(`Failed searching ${targetDocType} Link options with full fields: ${errLink.message}. Retrying with minimal fields...`);
              const res = await this.frappe.listDocs<any>(targetDocType, {
                fields: JSON.stringify(['name']),
                limit_page_length: 500,
                order_by: 'name asc',
              });
              if (res && res.length > 0) {
                return res.map((c) => ({
                  name: c.name,
                  county: c.name,
                  county_code: '',
                }));
              }
            }
          } else if (countyField.options) {
            const options = countyField.options
              .split('\n')
              .map((o: string) => o.trim())
              .filter(Boolean);
            if (options.length > 0) {
              this.logger.log(`Successfully fetched counties from the VTC Application Form Select dropdown options: ${options.length} found.`);
              return options.map((name: string) => ({
                name,
                county: name,
                county_code: '',
              }));
            }
          }
        }
      }
    } catch (err: any) {
      this.logger.warn(`Failed to inspect counties from 'VTC Application Form' metadata: ${err.message}.`);
    }

    // 2. Second attempt: try to query 'VTC Counties' collection directly
    try {
      const res = await this.frappe.listDocs<any>('VTC Counties', {
        fields: JSON.stringify(['name', 'county', 'county_code']),
        limit_page_length: 500,
        order_by: 'name asc',
      });
      return res.map((c) => ({
        name: c.name,
        county: c.county || c.name || '',
        county_code: c.county_code || '',
      }));
    } catch (err: any) {
      this.logger.warn(`Failed to fetch from standard 'VTC Counties' DocType: ${err.message}. Retrying with minimal select...`);
      try {
        const res = await this.frappe.listDocs<any>('VTC Counties', {
          fields: JSON.stringify(['name']),
          limit_page_length: 500,
          order_by: 'name asc',
        });
        return res.map((c) => ({
          name: c.name,
          county: c.name,
          county_code: '',
        }));
      } catch (innerErr: any) {
        this.logger.warn(`Failed other queries too: ${innerErr.message}. Returning fallback counties.`);
      }
    }

    return FALLBACK_COUNTIES;
  }

  async findSubcounties(parentCounty?: string) {
    const doctypesToTry = ['VTC Subcounties'];

    // We can also check if the form metadata specifies a target doctype for 'sub_county' (e.g. if it is a Link field)
    try {
      const meta = await this.frappe.getDoc<any>('DocType', 'VTC Application Form');
      if (meta && meta.fields) {
        const subCountyField = meta.fields.find((f: any) => f.fieldname === 'sub_county' || f.fieldname === 'subcounty');
        if (subCountyField && subCountyField.fieldtype === 'Link' && subCountyField.options) {
          doctypesToTry.unshift(subCountyField.options);
        }
      }
    } catch (e: any) {
      this.logger.warn(`Failed reading sub_county metadata: ${e.message}`);
    }

    // Dedup doctypes to try
    const targetDocTypes = Array.from(new Set(doctypesToTry));

    for (const doctype of targetDocTypes) {
      // Combination 1: county + subcounty_name
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'county', 'subcounty_name']),
          limit_page_length: 1000,
          order_by: 'name asc',
        };
        if (parentCounty) {
          params.filters = JSON.stringify([['county', '=', parentCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((s) => ({
            name: s.name,
            parent_county: s.county || '',
            subcounty_name: s.subcounty_name || s.name || '',
          }));
        }
      } catch (err) {}

      // Combination 2: parent_county + subcounty_name
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'parent_county', 'subcounty_name']),
          limit_page_length: 1000,
          order_by: 'name asc',
        };
        if (parentCounty) {
          params.filters = JSON.stringify([['parent_county', '=', parentCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((s) => ({
            name: s.name,
            parent_county: s.parent_county || '',
            subcounty_name: s.subcounty_name || s.name || '',
          }));
        }
      } catch (err) {}

      // Combination 3: county (and name as fallback subcounty_name)
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'county']),
          limit_page_length: 1000,
          order_by: 'name asc',
        };
        if (parentCounty) {
          params.filters = JSON.stringify([['county', '=', parentCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((s) => ({
            name: s.name,
            parent_county: s.county || '',
            subcounty_name: s.name || '',
          }));
        }
      } catch (err) {}

      // Combination 4: parent_county (and name as fallback subcounty_name)
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'parent_county']),
          limit_page_length: 1000,
          order_by: 'name asc',
        };
        if (parentCounty) {
          params.filters = JSON.stringify([['parent_county', '=', parentCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((s) => ({
            name: s.name,
            parent_county: s.parent_county || '',
            subcounty_name: s.name || '',
          }));
        }
      } catch (err) {}

      // Combination 5: name only (return all matched if no filter, or filter client-side if possible)
      try {
        const res = await this.frappe.listDocs<any>(doctype, {
          fields: JSON.stringify(['name']),
          limit_page_length: 1000,
          order_by: 'name asc',
        });
        if (res && res.length > 0) {
          return res.map((s) => ({
            name: s.name,
            parent_county: parentCounty || '',
            subcounty_name: s.name || '',
          }));
        }
      } catch (err) {}
    }

    // Fallback using Select field options from VTC Application Form if any
    try {
      const meta = await this.frappe.getDoc<any>('DocType', 'VTC Application Form');
      if (meta && meta.fields) {
        const subCountyField = meta.fields.find((f: any) => f.fieldname === 'sub_county' || f.fieldname === 'subcounty');
        if (subCountyField && subCountyField.options) {
          const options = subCountyField.options
            .split('\n')
            .map((o: string) => o.trim())
            .filter(Boolean);
          if (options.length > 0) {
            return options.map((name: string) => ({
              name,
              parent_county: parentCounty || 'Taita Taveta',
              subcounty_name: name,
            }));
          }
        }
      }
    } catch (err) {}

    // Hard fallback: Local dataset
    this.logger.log(`Using fallback subcounties dataset for ${parentCounty || 'all counties'}.`);
    if (parentCounty) {
      const filtered = FALLBACK_SUB_COUNTIES.filter(s => s.parent_county.toLowerCase() === parentCounty.toLowerCase());
      if (filtered.length > 0) return filtered;
    }
    return FALLBACK_SUB_COUNTIES;
  }

  async findWards(parentSubCounty?: string) {
    const doctypesToTry = ['VTC Wards'];

    // We can also check if the form metadata specifies a target doctype for 'vtc_wards' (e.g. if it is a Link field)
    try {
      const meta = await this.frappe.getDoc<any>('DocType', 'VTC Application Form');
      if (meta && meta.fields) {
        const wardField = meta.fields.find((f: any) => f.fieldname === 'vtc_wards' || f.fieldname === 'ward' || f.fieldname === 'vtc_ward');
        if (wardField && wardField.fieldtype === 'Link' && wardField.options) {
          doctypesToTry.unshift(wardField.options);
        }
      }
    } catch (e: any) {
      this.logger.warn(`Failed reading ward metadata: ${e.message}`);
    }

    // Dedup doctypes to try
    const targetDocTypes = Array.from(new Set(doctypesToTry));

    for (const doctype of targetDocTypes) {
      // Combination 1: sub_county + ward_name
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'sub_county', 'ward_name']),
          limit_page_length: 2000,
          order_by: 'name asc',
        };
        if (parentSubCounty) {
          params.filters = JSON.stringify([['sub_county', '=', parentSubCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((w) => ({
            name: w.name,
            parent_sub_county: w.sub_county || '',
            ward_name: w.ward_name || w.name || '',
          }));
        }
      } catch (err) {}

      // Combination 2: parent_sub_county + ward_name
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'parent_sub_county', 'ward_name']),
          limit_page_length: 2000,
          order_by: 'name asc',
        };
        if (parentSubCounty) {
          params.filters = JSON.stringify([['parent_sub_county', '=', parentSubCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((w) => ({
            name: w.name,
            parent_sub_county: w.parent_sub_county || '',
            ward_name: w.ward_name || w.name || '',
          }));
        }
      } catch (err) {}

      // Combination 3: sub_county (and name as fallback ward_name)
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'sub_county']),
          limit_page_length: 2000,
          order_by: 'name asc',
        };
        if (parentSubCounty) {
          params.filters = JSON.stringify([['sub_county', '=', parentSubCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((w) => ({
            name: w.name,
            parent_sub_county: w.sub_county || '',
            ward_name: w.name || '',
          }));
        }
      } catch (err) {}

      // Combination 4: parent_sub_county (and name as fallback ward_name)
      try {
        const params: Record<string, any> = {
          fields: JSON.stringify(['name', 'parent_sub_county']),
          limit_page_length: 2000,
          order_by: 'name asc',
        };
        if (parentSubCounty) {
          params.filters = JSON.stringify([['parent_sub_county', '=', parentSubCounty]]);
        }
        const res = await this.frappe.listDocs<any>(doctype, params);
        if (res && res.length > 0) {
          return res.map((w) => ({
            name: w.name,
            parent_sub_county: w.parent_sub_county || '',
            ward_name: w.name || '',
          }));
        }
      } catch (err) {}

      // Combination 5: name only (no filters)
      try {
        const res = await this.frappe.listDocs<any>(doctype, {
          fields: JSON.stringify(['name']),
          limit_page_length: 2000,
          order_by: 'name asc',
        });
        if (res && res.length > 0) {
          return res.map((w) => ({
            name: w.name,
            parent_sub_county: parentSubCounty || '',
            ward_name: w.name || '',
          }));
        }
      } catch (err) {}
    }

    // Fallback using Select field options from VTC Application Form if any
    try {
      const meta = await this.frappe.getDoc<any>('DocType', 'VTC Application Form');
      if (meta && meta.fields) {
        const wardField = meta.fields.find((f: any) => f.fieldname === 'vtc_wards' || f.fieldname === 'ward' || f.fieldname === 'vtc_ward');
        if (wardField && wardField.options) {
          const options = wardField.options
            .split('\n')
            .map((o: string) => o.trim())
            .filter(Boolean);
          if (options.length > 0) {
            return options.map((name: string) => ({
              name,
              parent_sub_county: parentSubCounty || 'Mwatate',
              ward_name: name,
            }));
          }
        }
      }
    } catch (err) {}

    // Hard fallback: Local dataset
    this.logger.log(`Using fallback wards dataset for ${parentSubCounty || 'all sub-counties'}.`);
    if (parentSubCounty) {
      const filtered = FALLBACK_WARDS.filter(w => w.parent_sub_county.toLowerCase() === parentSubCounty.toLowerCase());
      if (filtered.length > 0) return filtered;
    }
    return FALLBACK_WARDS;
  }
}
