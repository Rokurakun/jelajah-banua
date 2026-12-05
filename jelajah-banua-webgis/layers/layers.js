var kotakDunia = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
if (typeof json_MaskingLuar_1 !== 'undefined') {
    json_MaskingLuar_1.features.forEach(function(f) {
        if (f.geometry.type === 'Polygon') {
            f.geometry.coordinates[0] = kotakDunia;
        } else if (f.geometry.type === 'MultiPolygon') {
            f.geometry.coordinates[0][0] = kotakDunia;
        }
    });
}
var wms_layers = [];
var format_MaskingLuar_1 = new ol.format.GeoJSON();
var features_MaskingLuar_1 = format_MaskingLuar_1.readFeatures(json_MaskingLuar_1, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MaskingLuar_1 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MaskingLuar_1.addFeatures(features_MaskingLuar_1);
var lyr_MaskingLuar_1 = new ol.layer.VectorImage({
                imageRatio: 1,
                declutter: false,
                source:jsonSource_MaskingLuar_1, 
                style: style_MaskingLuar_1,
                popuplayertitle: 'Masking Luar',
                interactive: false,
                title: '<img src="styles/legend/MaskingLuar_1.png" /> Masking Luar'
            });
var format_BatasKabupatenKota_2 = new ol.format.GeoJSON();
var features_BatasKabupatenKota_2 = format_BatasKabupatenKota_2.readFeatures(json_BatasKabupatenKota_2, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_BatasKabupatenKota_2 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_BatasKabupatenKota_2.addFeatures(features_BatasKabupatenKota_2);
var lyr_BatasKabupatenKota_2 = new ol.layer.VectorImage({
                imageRatio: 1,
                declutter: false,
                opacity: 0.45,
                source:jsonSource_BatasKabupatenKota_2, 
                style: style_BatasKabupatenKota_2,
                popuplayertitle: 'Batas Kabupaten/Kota',
                interactive: false,
    title: 'Batas Kabupaten/Kota<br />\
    <img src="styles/legend/BatasKabupatenKota_2_0.png" /> BALANGAN<br />\
    <img src="styles/legend/BatasKabupatenKota_2_1.png" /> BARITO KUALA<br />\
    <img src="styles/legend/BatasKabupatenKota_2_2.png" /> HULUSUNGAI SELATAN<br />\
    <img src="styles/legend/BatasKabupatenKota_2_3.png" /> HULUSUNGAI TENGAH<br />\
    <img src="styles/legend/BatasKabupatenKota_2_4.png" /> BANJAR<br />\
    <img src="styles/legend/BatasKabupatenKota_2_5.png" /> HULUSUNGAI UTARA<br />\
    <img src="styles/legend/BatasKabupatenKota_2_6.png" /> KOTA BANJARBARU<br />\
    <img src="styles/legend/BatasKabupatenKota_2_7.png" /> KOTA BANJARMASIN<br />\
    <img src="styles/legend/BatasKabupatenKota_2_8.png" /> KOTABARU<br />\
    <img src="styles/legend/BatasKabupatenKota_2_9.png" /> TABALONG<br />\
    <img src="styles/legend/BatasKabupatenKota_2_10.png" /> TANAHBUMBU<br />\
    <img src="styles/legend/BatasKabupatenKota_2_11.png" /> TANAHLAUT<br />\
    <img src="styles/legend/BatasKabupatenKota_2_12.png" /> TAPIN<br />' });
var format_DestinasiWisata_3 = new ol.format.GeoJSON();
var features_DestinasiWisata_3 = format_DestinasiWisata_3.readFeatures(json_DestinasiWisata_3, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_DestinasiWisata_3 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_DestinasiWisata_3.addFeatures(features_DestinasiWisata_3);
var lyr_DestinasiWisata_3 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_DestinasiWisata_3, 
                style: style_DestinasiWisata_3,
                popuplayertitle: 'Destinasi Wisata',
                interactive: true,
    title: 'Destinasi Wisata<br />\
    <img src="styles/legend/DestinasiWisata_3_0.png" /> Wisata Alam<br />\
    <img src="styles/legend/DestinasiWisata_3_1.png" /> Wisata Bersejarah<br />\
    <img src="styles/legend/DestinasiWisata_3_2.png" /> Wisata Edukasi<br />\
    <img src="styles/legend/DestinasiWisata_3_3.png" /> Wisata Religi<br />\
    <img src="styles/legend/DestinasiWisata_3_4.png" /> Wisata Hiburan<br />\
    <img src="styles/legend/DestinasiWisata_3_5.png" /> <br />' });
var format_Penginapan_4 = new ol.format.GeoJSON();
var features_Penginapan_4 = format_Penginapan_4.readFeatures(json_Penginapan_4, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_Penginapan_4 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Penginapan_4.addFeatures(features_Penginapan_4);
var lyr_Penginapan_4 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Penginapan_4, 
                style: style_Penginapan_4,
                popuplayertitle: 'Penginapan',
                interactive: true,
                title: '<img src="styles/legend/Penginapan_4.png" /> Penginapan'
            });

lyr_MaskingLuar_1.setVisible(false);
var layersList = [lyr_MaskingLuar_1,lyr_BatasKabupatenKota_2,lyr_DestinasiWisata_3,lyr_Penginapan_4];
lyr_MaskingLuar_1.set('fieldAliases', {'fid': 'fid', });
lyr_BatasKabupatenKota_2.set('fieldAliases', {'fid': 'fid', 'KDPPUM': 'KDPPUM', 'NAMOBJ': 'NAMOBJ', 'REMARK': 'REMARK', 'KDPBPS': 'KDPBPS', 'FCODE': 'FCODE', 'LUASWH': 'LUASWH', 'UUPP': 'UUPP', 'SRS_ID': 'SRS_ID', 'LCODE': 'LCODE', 'METADATA': 'METADATA', 'KDEBPS': 'KDEBPS', 'KDEPUM': 'KDEPUM', 'KDCBPS': 'KDCBPS', 'KDCPUM': 'KDCPUM', 'KDBBPS': 'KDBBPS', 'KDBPUM': 'KDBPUM', 'WADMKD': 'WADMKD', 'WIADKD': 'WIADKD', 'WADMKC': 'WADMKC', 'WIADKC': 'WIADKC', 'WADMKK': 'WADMKK', 'WIADKK': 'WIADKK', 'WADMPR': 'WADMPR', 'WIADPR': 'WIADPR', 'TIPADM': 'TIPADM', 'SHAPE_Leng': 'SHAPE_Leng', 'SHAPE_Area': 'SHAPE_Area', 'layer': 'layer', 'path': 'path', });
lyr_DestinasiWisata_3.set('fieldAliases', {'fid': 'fid', 'id_wisata': 'id_wisata', 'wilayah': 'Kabupaten/Kota', 'nama_tempat': 'Nama Wisata', 'kategori': 'Kategori', 'alamat': 'Alamat', 'latitude': 'latitude', 'longitude': 'longitude', 'HTM (Rp)': 'Harga Tiket', 'jam_operasional (WITA)': 'Jam Operasional', 'penginapan_1': 'Penginapan Terdekat 1', 'penginapan_2': 'Penginapan Terdekat 2', });
lyr_Penginapan_4.set('fieldAliases', {'fid': 'fid', 'id_penginapan': 'id_penginapan', 'nama_penginapan': 'Nama Penginapan', 'alamat': 'Alamat', 'kategori': 'Kategori', 'bintang_hotel': 'Bintang Hotel', 'latitude': 'latitude', 'longitude': 'longitude', 'rating': 'Rating', });
lyr_MaskingLuar_1.set('fieldImages', {'fid': 'TextEdit', });
lyr_BatasKabupatenKota_2.set('fieldImages', {'fid': 'TextEdit', 'KDPPUM': 'TextEdit', 'NAMOBJ': 'TextEdit', 'REMARK': 'TextEdit', 'KDPBPS': 'TextEdit', 'FCODE': 'TextEdit', 'LUASWH': 'TextEdit', 'UUPP': 'TextEdit', 'SRS_ID': 'TextEdit', 'LCODE': 'TextEdit', 'METADATA': 'TextEdit', 'KDEBPS': 'TextEdit', 'KDEPUM': 'TextEdit', 'KDCBPS': 'TextEdit', 'KDCPUM': 'TextEdit', 'KDBBPS': 'TextEdit', 'KDBPUM': 'TextEdit', 'WADMKD': 'TextEdit', 'WIADKD': 'TextEdit', 'WADMKC': 'TextEdit', 'WIADKC': 'TextEdit', 'WADMKK': 'TextEdit', 'WIADKK': 'TextEdit', 'WADMPR': 'TextEdit', 'WIADPR': 'TextEdit', 'TIPADM': 'TextEdit', 'SHAPE_Leng': 'TextEdit', 'SHAPE_Area': 'TextEdit', 'layer': 'TextEdit', 'path': 'TextEdit', });
lyr_DestinasiWisata_3.set('fieldImages', {'fid': 'TextEdit', 'id_wisata': 'Range', 'wilayah': 'TextEdit', 'nama_tempat': 'TextEdit', 'kategori': 'TextEdit', 'alamat': 'TextEdit', 'latitude': 'TextEdit', 'longitude': 'TextEdit', 'HTM (Rp)': 'TextEdit', 'jam_operasional (WITA)': 'TextEdit', 'penginapan_1': 'TextEdit', 'penginapan_2': 'TextEdit', });
lyr_Penginapan_4.set('fieldImages', {'fid': 'TextEdit', 'id_penginapan': 'Range', 'nama_penginapan': 'TextEdit', 'alamat': 'TextEdit', 'kategori': 'TextEdit', 'bintang_hotel': 'TextEdit', 'latitude': 'TextEdit', 'longitude': 'TextEdit', 'rating': 'TextEdit', });
lyr_MaskingLuar_1.set('fieldLabels', {'fid': 'inline label - visible with data', });
lyr_BatasKabupatenKota_2.set('fieldLabels', {'fid': 'inline label - visible with data', 'KDPPUM': 'inline label - visible with data', 'NAMOBJ': 'inline label - visible with data', 'REMARK': 'inline label - visible with data', 'KDPBPS': 'inline label - visible with data', 'FCODE': 'inline label - visible with data', 'LUASWH': 'inline label - visible with data', 'UUPP': 'inline label - visible with data', 'SRS_ID': 'inline label - visible with data', 'LCODE': 'inline label - visible with data', 'METADATA': 'inline label - visible with data', 'KDEBPS': 'inline label - visible with data', 'KDEPUM': 'inline label - visible with data', 'KDCBPS': 'inline label - visible with data', 'KDCPUM': 'inline label - visible with data', 'KDBBPS': 'inline label - visible with data', 'KDBPUM': 'inline label - visible with data', 'WADMKD': 'inline label - visible with data', 'WIADKD': 'inline label - visible with data', 'WADMKC': 'inline label - visible with data', 'WIADKC': 'inline label - visible with data', 'WADMKK': 'inline label - visible with data', 'WIADKK': 'inline label - visible with data', 'WADMPR': 'inline label - visible with data', 'WIADPR': 'inline label - visible with data', 'TIPADM': 'inline label - visible with data', 'SHAPE_Leng': 'inline label - visible with data', 'SHAPE_Area': 'inline label - visible with data', 'layer': 'inline label - visible with data', 'path': 'inline label - visible with data', });
lyr_DestinasiWisata_3.set('fieldLabels', {'fid': 'hidden field', 'id_wisata': 'hidden field', 'wilayah': 'inline label - visible with data', 'nama_tempat': 'inline label - visible with data', 'kategori': 'inline label - visible with data', 'alamat': 'inline label - visible with data', 'latitude': 'hidden field', 'longitude': 'hidden field', 'HTM (Rp)': 'inline label - visible with data', 'jam_operasional (WITA)': 'inline label - visible with data', 'penginapan_1': 'hidden field', 'penginapan_2': 'hidden field', });
lyr_Penginapan_4.set('fieldLabels', {'fid': 'hidden field', 'id_penginapan': 'hidden field', 'nama_penginapan': 'inline label - visible with data', 'alamat': 'inline label - visible with data', 'kategori': 'inline label - visible with data', 'bintang_hotel': 'inline label - visible with data', 'latitude': 'hidden field', 'longitude': 'hidden field', 'rating': 'inline label - visible with data', });
lyr_Penginapan_4.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});